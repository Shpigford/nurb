import Foundation
import Network
import SwiftUI
import UIKit

/// The one model behind every screen: which computer, whether it is in reach, and its parts.
@MainActor @Observable
final class AppState {
    enum Reach: Equatable {
        case connecting
        case connected
        /// The computer is asleep, off, or has nurb closed.
        case away
        /// The relay is there and will not let this phone in.
        case refused
        /// This phone has no network.
        case offline
        /// The two apps cannot talk, and this says which to update.
        case outdated(String)
    }

    /// False until the Keychain was read, so nothing says there is no computer too soon.
    private(set) var begun = false
    private(set) var computer: Computer?
    private(set) var reach: Reach = .connecting
    private(set) var library: Library?
    private(set) var lastConnected: Date?
    /// A link that opened the app while a computer is already connected.
    var asking: PairingCode?

    let saved: Saved
    private let relay: URL
    private var connection: Connection?
    private var running: Task<Void, Never>?
    private var pinging: Task<Void, Never>?
    private var refreshing = false
    private var stale = false
    private var seen = (epoch: "", seq: 0)
    private let network = NWPathMonitor()
    private var online = true

    private static let ping: Duration = .seconds(20)
    private static let lastConnectedKey = "lastConnected"

    init(relay: URL = AppState.relayURL, saved: Saved = Saved()) {
        self.relay = relay
        self.saved = saved
        network.pathUpdateHandler = { [weak self] path in
            let online = path.status == .satisfied
            Task { @MainActor in self?.network(online) }
        }
        network.start(queue: .main)
    }

    nonisolated static var relayURL: URL {
        let set = Bundle.main.object(forInfoDictionaryKey: "NurbRelayURL") as? String
        return set.flatMap(URL.init(string:)) ?? URL(string: "wss://relay.nurb.app")!
    }

    /// Reads what this phone remembers, once, and only with the app on the screen. iOS can
    /// start an app ahead of time on a phone nobody has unlocked since it restarted, and
    /// then both stores look empty.
    private func begin() {
        guard !begun else { return }
        begun = true
        // Keychain items outlive a deleted app. A new install starts with no computer.
        if !UserDefaults.standard.bool(forKey: "launched") {
            Keychain.clear()
            UserDefaults.standard.set(true, forKey: "launched")
        }
        computer = Keychain.read()
        lastConnected = UserDefaults.standard.object(forKey: Self.lastConnectedKey) as? Date
    }

    // MARK: Staying connected

    /// iOS stops a socket soon after the app leaves the screen, so this runs only while it
    /// is in front and starts over each time.
    func appeared() {
        begin()
        guard running == nil, computer != nil else { return }
        reach = online ? .connecting : .offline
        running = Task { [weak self] in
            if self?.library == nil, let kept = await self?.saved.library() { self?.library = kept }
            await self?.stayConnected()
        }
    }

    func disappeared() {
        running?.cancel()
        running = nil
        let closing = connection
        connection = nil
        Task { [saved] in
            await closing?.close()
            await saved.trim()
        }
    }

    func tryAgain() {
        disappeared()
        appeared()
    }

    private func network(_ now: Bool) {
        let back = now && !online
        online = now
        if !now, running != nil { reach = .offline }
        if back, running != nil { tryAgain() }
    }

    private func stayConnected() async {
        var pause: TimeInterval = 1
        while !Task.isCancelled, let computer {
            let connection = Connection(computer: computer, relay: relay)
            self.connection = connection
            await connection.open()
            var ending = Connection.Ending.lost
            for await event in connection.events {
                guard !Task.isCancelled else { break }
                switch event {
                case .ready:
                    if await greet(connection) { pause = 1 }
                case .away: reach = .away
                case .changed: refresh()
                case .closed(let why): ending = why
                }
            }
            await connection.close()
            guard !Task.isCancelled else { return }
            self.connection = nil
            var wait = pause
            switch ending {
            case .refused:
                await refused()
                // It may only be that the computer has not told the relay about us yet.
                wait = 30
            case .wait(let asked):
                reach = .away
                wait = asked
            case .lost:
                if case .outdated = reach {} else { reach = online ? (pause > 1 ? .away : .connecting) : .offline }
            }
            pause = min(pause * 2, 30)
            try? await Task.sleep(for: .seconds(wait))
        }
    }

    private struct HelloArgs: Encodable {
        let proto = 1
        let min = 1
        let app: String
        let epoch: String
        let after: Int
    }

    private struct HelloAnswer: Decodable {
        let min: Int
        let name: String
        let epoch: String
        let seq: Int
        let reset: Bool
    }

    private func hello(_ connection: Connection) async throws -> HelloAnswer {
        let late = Task {
            while true {
                try await Task.sleep(for: Connection.greetingTime)
                await connection.closeIfSilent()
            }
        }
        defer { late.cancel() }
        let version = Bundle.main.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String ?? "0"
        return try await connection.ask("hello", HelloArgs(app: version, epoch: seen.epoch, after: seen.seq))
    }

    /// Says hello, reads the library, and keeps saying hello so a computer that fell
    /// asleep is noticed.
    private func greet(_ connection: Connection) async -> Bool {
        do {
            let answer = try await hello(connection)
            guard answer.min <= 1 else {
                reach = .outdated("Update nurb on this \(UIDevice.current.model) to see your parts.")
                return false
            }
            heard(answer)
            refresh()
            // A computer that comes and goes is greeted each time, on the same socket.
            pinging?.cancel()
            pinging = Task { [weak self] in await self?.keepPinging(connection) }
            return true
        } catch let refusal as Connection.Refusal {
            reach = .outdated(refusal.message)
            return false
        } catch {
            return false
        }
    }

    private func keepPinging(_ connection: Connection) async {
        while connection === self.connection {
            try? await Task.sleep(for: Self.ping)
            guard !Task.isCancelled, connection === self.connection, reach == .connected else { return }
            guard let answer = try? await hello(connection) else { return }
            if answer.reset { refresh() }
            heard(answer)
        }
    }

    private func heard(_ answer: HelloAnswer) {
        seen = (answer.epoch, answer.seq)
        reach = .connected
        lastConnected = .now
        UserDefaults.standard.set(Date.now, forKey: Self.lastConnectedKey)
        if var computer, computer.name != answer.name {
            computer.name = answer.name
            self.computer = computer
            try? Keychain.write(computer)
        }
    }

    /// A phone that was removed shows nothing it had saved.
    private func refused() async {
        reach = .refused
        library = nil
        await saved.forget()
    }

    /// Reads the library. One read at a time, and one more after it if something changed
    /// meanwhile, because a read can wait behind a long build.
    func refresh() {
        stale = true
        guard !refreshing, let connection else { return }
        refreshing = true
        Task {
            defer { refreshing = false }
            while stale, connection === self.connection {
                stale = false
                do {
                    let library: Library = try await connection.ask("library.list")
                    // Removed a moment ago, and what was saved is already gone.
                    guard connection === self.connection else { break }
                    if library != self.library { self.library = library }
                    await saved.keep(library)
                    await savePictures(library)
                } catch is Connection.Refusal {
                    // The computer is there and its engine is starting, or too busy to say
                    // so. Nothing announces the end of that, so this asks again.
                    stale = true
                    try? await Task.sleep(for: .seconds(3))
                } catch {
                    break
                }
            }
            // A newer connection asked while this one was failing.
            if stale, connection !== self.connection { Task { refresh() } }
        }
    }

    /// Pictures are a few kilobytes each, so every card has one when there is no computer.
    /// A change waiting to be read comes first, and the rest of these after it.
    private func savePictures(_ library: Library) async {
        let reading = connection
        let dark = UITraitCollection.current.userInterfaceStyle == .dark
        for part in library.parts {
            guard !stale, connection === reading else { return }
            guard let name = dark ? part.pictureDark : part.picture else { continue }
            _ = try? await blob(name)
        }
    }

    // MARK: Reading a part

    /// The saved copy, or the computer's when it is in reach.
    func blob(_ name: String) async throws -> Data {
        guard let connection else {
            guard let saved = await saved.blob(name) else { throw Connection.Closed() }
            return saved
        }
        return try await saved.blob(name) { try await connection.blob($0) }
    }

    func detail(of part: Part) async throws -> PartDetail {
        guard let connection else { throw Connection.Closed() }
        return try await connection.ask("part.get", ["part": part.id])
    }

    // MARK: Pairing

    private struct PairArgs: Encodable {
        let proof: String
        let name: String
    }

    private struct PairAnswer: Decodable { let name: String }

    enum PairingTrouble: LocalizedError {
        case used, away, offline

        var errorDescription: String? {
            switch self {
            case .used: "That code no longer works. Each one works once, for five minutes. Make a new one on your computer."
            case .away: "Can't reach your computer. Check that nurb is open there and still showing the code."
            case .offline: "There is no internet connection here."
            }
        }
    }

    /// Pairs with the computer that made this code, in place of any before it.
    func pair(_ code: PairingCode) async throws {
        begin()
        guard online else { throw PairingTrouble.offline }
        var computer = Computer(code: code)
        let connection = Connection(computer: computer, relay: relay)
        await connection.open()
        let late = Task {
            try await Task.sleep(for: .seconds(15))
            await connection.close()
        }
        defer {
            late.cancel()
            Task { await connection.close() }
        }
        var paired = false
        events: for await event in connection.events {
            switch event {
            case .ready:
                let name = UIDevice.current.name
                do {
                    let answer: PairAnswer = try await connection.ask("pair", PairArgs(proof: code.proof, name: name))
                    computer.name = answer.name
                    paired = true
                } catch is Connection.Refusal {
                    throw PairingTrouble.used
                } catch {
                    throw PairingTrouble.away
                }
                break events
            case .closed(.refused): throw PairingTrouble.used
            case .closed, .away: throw PairingTrouble.away
            case .changed: break
            }
        }
        guard paired else { throw PairingTrouble.away }
        await forget()
        try Keychain.write(computer)
        self.computer = computer
        appeared()
    }

    /// Tells the computer, when it is in reach, and forgets everything here.
    func forget() async {
        if reach == .connected, let connection {
            _ = try? await connection.ask("unpair", as: Connection.Nothing.self)
        }
        disappeared()
        Keychain.clear()
        computer = nil
        library = nil
        lastConnected = nil
        seen = ("", 0)
        UserDefaults.standard.removeObject(forKey: Self.lastConnectedKey)
        await saved.forget()
    }

    /// A pairing link that opened the app.
    func open(_ url: URL) {
        guard let code = PairingCode(url.absoluteString) else { return }
        asking = code
    }
}
