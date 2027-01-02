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
        /// There is no computer. These are the parts and conversations in `Demo.bundle`.
        case demo
    }

    /// False until the Keychain was read, so nothing says there is no computer too soon.
    private(set) var begun = false
    private(set) var computer: Computer? {
        didSet {
            #if THINGS
                things.computer = computer
            #endif
        }
    }
    private(set) var reach: Reach {
        didSet {
            if reach != .connected {
                fresh = false
                clearPrinters()
            }
        }
    }
    private(set) var printers: [Printers.Printer] = []
    private var printerRead: Task<Void, Never>?
    private var printersChanged = false
    private(set) var library: Library?
    /// The library was read since the computer came in reach, so what it leaves out is not there.
    private(set) var fresh = false
    private(set) var lastConnected: Date?
    /// A link that opened the app while a computer is already connected.
    var asking: PairingCode?
    /// Photos another app handed over, for the next new part. The library takes them.
    var brought: [Photo] = []

    /// Who answers a new part, as the computer last said. Nil when its nurb has no
    /// conversations to offer.
    private(set) var agent: Agent?
    /// What the computer's nurb can do, as it last said.
    private(set) var ops: Set<String> = []
    /// The ways of measuring a size that the computer's nurb takes, as it last said.
    private(set) var measures: Set<String> = []
    /// Whether an alert would get here, which takes a relay that can send one.
    private(set) var alertable = false
    /// The computer knows where to send alerts for this phone.
    private(set) var alerting = false
    /// Projects an agent is at work in, and in which of their parts.
    private(set) var working: [String: Working] = [:]
    /// The conversation on the screen.
    private(set) var conversation: Conversation?
    let outbox: Outbox
    #if THINGS
        /// What somebody made that may send messages here.
        let things: ThingBook
    #endif
    /// What somebody is building, step by step.
    let bench = Bench()
    /// Words for the message box of a part, from a question about its step.
    var asks: (part: String, text: String)?
    /// The agents the person agreed to send to.
    private var agreed: Set<String> = []
    private var delivering = false
    private var reading = false
    private var unread = false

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
    private static let agreedKey = "agreed"
    private static let agentKey = "agent"

    init(relay: URL = AppState.relayURL, saved: Saved = Saved(), reach: Reach = .connecting, outbox: Outbox = Outbox(), computer: Computer? = nil) {
        self.computer = computer
        self.outbox = outbox
        #if THINGS
            things = ThingBook(relay: relay, store: reach == .demo ? nil : Things.shared)
        #endif
        self.relay = relay
        self.saved = saved
        self.reach = reach
        guard reach != .demo else { return }
        network.pathUpdateHandler = { [weak self] path in
            var online = path.status == .satisfied
            #if DEBUG
                // A simulator has no switch for its network.
                if ProcessInfo.processInfo.environment["NURB_TEST_OFFLINE"] != nil { online = false }
            #endif
            Task { @MainActor [online] in self?.network(online) }
        }
        network.start(queue: .main)
        Alerts.shared.changed = { [weak self] in
            self?.tellAlerts()
            #if THINGS
                self?.tellThings()
            #endif
        }
        #if THINGS
            Alerts.shared.came = { [weak self] in self?.things.read($0) }
        #endif
        Alerts.shared.shows = { [weak self] in self?.refs.contains($0) == true }
    }

    /// A model of its own for the demo, so nothing of the person's is near it. It connects
    /// to nothing, and what it shows was made and said for real and then copied here.
    static func demo() async -> AppState {
        let state = AppState(saved: Saved(folder: Bundle.main.url(forResource: "Demo", withExtension: "bundle")!, plain: true), reach: .demo)
        state.library = await state.saved.library()
        return state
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
        computer = computer ?? Keychain.read()
        lastConnected = UserDefaults.standard.object(forKey: Self.lastConnectedKey) as? Date
        agreed = Set(UserDefaults.standard.stringArray(forKey: Self.agreedKey) ?? [])
        agent = UserDefaults.standard.data(forKey: Self.agentKey).flatMap { try? JSONDecoder().decode(Agent.self, from: $0) }
        outbox.load()
        #if THINGS
            things.load()
        #endif
        bench.load()
    }

    // MARK: Staying connected

    /// iOS stops a socket soon after the app leaves the screen, so this runs only while it
    /// is in front and starts over each time.
    func appeared() {
        begin()
        #if THINGS
            // Also without a computer, for what the relay hasn't heard yet of one that is gone.
            tellThings()
        #endif
        guard computer != nil else { return }
        bringIn()
        Task {
            await Alerts.shared.refresh()
            #if THINGS
                things.read(await Alerts.shared.delivered())
            #endif
        }
        Alerts.shared.clear(refs)
        guard running == nil else { return }
        reach = online ? .connecting : .offline
        running = Task { [weak self] in
            if self?.library == nil, let kept = await self?.saved.library() { self?.library = kept }
            await self?.stayConnected()
        }
    }

    func disappeared() {
        running?.cancel()
        running = nil
        clearPrinters()
        let closing = connection
        connection = nil
        bench.lost()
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
                case .away:
                    reach = .away
                    conversation?.lost()
                case .changed(let working):
                    heard(working)
                    refreshPrinters()
                    #if THINGS
                        refreshThings()
                    #endif
                    refresh()
                    readConversation()
                case .chat(let now): heard(now)
                case .place(let part, let place):
                    bench.heard(part, place)
                    meetBench()
                case .closed(let why): ending = why
                }
            }
            await connection.close()
            bench.lost()
            guard !Task.isCancelled else { return }
            self.connection = nil
            conversation?.lost()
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
        let ops: [String]
        let agent: Agent?
        let working: [Working]?
        let alerts: [String]?
        let how: [String]?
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
            meetBench(fresh: true)
            refresh()
            tellAlerts()
            #if THINGS
                refreshThings()
            #endif
            if let conversation { Task { await open(conversation) } }
            Task { await reconcile() }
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
            if answer.reset {
                refresh()
                readConversation()
            }
            #if THINGS
                let had = ops.contains("things.list")
            #endif
            heard(answer)
            #if THINGS
                if answer.reset || had != ops.contains("things.list") { refreshThings() }
            #endif
        }
    }

    private func heard(_ answer: HelloAnswer) {
        seen = (answer.epoch, answer.seq)
        reach = .connected
        heard(answer.working ?? [])
        ops = Set(answer.ops)
        refreshPrinters()
        measures = Set(answer.how ?? [])
        alertable = ops.contains("alerts.set") && answer.alerts?.contains(Alerts.env) == true
        let next = answer.ops.contains("chat.send") ? answer.agent : nil
        if next != agent {
            agent = next
            UserDefaults.standard.set(try? JSONEncoder().encode(next), forKey: Self.agentKey)
        }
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
        working = [:]
        await saved.forget()
        bench.forget()
        #if THINGS
            if let token = Alerts.shared.token { await things.tidy(token: token, sure: Set(things.active.map(\.thing))) }
        #endif
    }

    private func clearPrinters() {
        printerRead?.cancel()
        printerRead = nil
        printers = []
    }

    // Never cache readings offline. Coalesce changes during a slow request into one more read.
    private func refreshPrinters() {
        guard ops.contains("printers.list"), reach == .connected, let connection else {
            clearPrinters()
            return
        }
        printersChanged = true
        guard printerRead == nil else { return }
        printerRead = Task {
            repeat {
                printersChanged = false
                let answer: Printers? = try? await connection.ask("printers.list")
                guard !Task.isCancelled else { return }
                printers = answer?.printers ?? []
            } while printersChanged
            printerRead = nil
        }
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
                    fresh = true
                    meetBench()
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
        let systems = (library.projects ?? []).compactMap(\.system).map { dark ? $0.pictureDark : $0.picture }
        for name in systems + library.parts.map({ dark ? $0.pictureDark : $0.picture }) {
            guard !stale, connection === reading else { return }
            guard let name else { continue }
            _ = try? await blob(name)
        }
    }

    // MARK: Building it

    /// The computer has the steps of its parts for this phone.
    var builds: Bool { ops.contains("steps.get") }

    /// The way to a part's steps. A piece without steps of its own leads to those of what it belongs to.
    func assembling(_ part: Part, busy: Bool = false) -> Assembling? {
        guard let whole = part.assembles == true ? part : library?.whole(of: part) else { return nil }
        return Assembling(whole, piece: whole.id != part.id, job: bench.job(whole.id), reach: reach, builds: builds, computer: computer?.name ?? "your computer", busy: busy)
    }

    private func meetBench(fresh: Bool = false) {
        guard builds, reach == .connected else { return }
        bench.met(connection, library, fresh: fresh)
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

    // MARK: Handing a part over

    private struct PartArgs: Encodable { let part: String }
    private struct Opened: Decodable { let app: String }
    private struct FileAnswer: Decodable { let blob, name: String }
    private struct LinkAnswer: Decodable { let url: String }

    private func hand<Answer: Decodable & Sendable>(_ op: String, _ part: Part, as: Answer.Type = Answer.self) async throws -> Answer {
        guard let connection else { throw Connection.Closed() }
        return try await connection.ask(op, PartArgs(part: part.id))
    }

    /// Opens the part in the slicer on the computer, and says which one that was.
    func openOnComputer(_ part: Part) async throws -> String {
        try await hand("part.open", part, as: Opened.self).app
    }

    private static let shared = URL.temporaryDirectory.appending(path: "share")

    /// The part's 3MF, in a file with its name.
    func file(of part: Part) async throws -> URL {
        let answer: FileAnswer = try await hand("part.file", part)
        guard let connection else { throw Connection.Closed() }
        let data = try await connection.blob(answer.blob)
        // Only the last one is kept.
        let folder = Self.shared
        try? FileManager.default.removeItem(at: folder)
        try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
        let file = folder.appending(path: (answer.name as NSString).lastPathComponent)
        try data.write(to: file, options: .completeFileProtectionUntilFirstUserAuthentication)
        return file
    }

    struct LinkReview: Decodable, Sendable { let summary, digest: String }

    func reviewLink(_ part: Part) async throws -> LinkReview {
        try await hand("part.review", part)
    }

    /// Puts the part as it is now at its public link, which it gets if it has none.
    func link(to part: Part, digest: String?) async throws -> String {
        guard let connection else { throw Connection.Closed() }
        var args = ["part": part.id]
        args["digest"] = digest
        return try await connection.ask("part.link", args, as: LinkAnswer.self).url
    }

    func unlink(_ part: Part) async throws {
        _ = try await hand("part.unlink", part, as: Connection.Nothing.self)
    }

    // MARK: Alerts

    private struct AlertArgs: Encodable {
        let token: String?
        let env: String
    }

    /// Tells the computer where an alert for this phone goes, or that none should.
    private func tellAlerts() {
        let alerts = Alerts.shared
        guard alertable, let connection, alerts.answer == .no || (alerts.answer == .yes && alerts.token != nil) else { return }
        let token = alerts.answer == .yes ? alerts.token : nil
        Task {
            let told = try? await connection.ask("alerts.set", AlertArgs(token: token, env: Alerts.env), as: Connection.Nothing.self)
            alerting = told != nil && token != nil
        }
    }

    /// What an alert could call the conversation on the screen.
    private var refs: Set<String> {
        guard let talk = conversation?.talk else { return [] }
        var ids = [talk.part ?? talk.chat]
        // Of a project's parts only the one whose conversation this is, with its pieces.
        ids += library?.parts.filter { $0.project.id == talk.chat && (talk.part == nil || library?.talker(of: $0) == talk.part) }.map(\.id) ?? []
        return Set(ids.map(Alerts.ref))
    }

    private func chat(at place: Place?) -> String? {
        switch place {
        case .part(let id): library?.part(id)?.project.id
        case .new(let chat): chat
        case .begun(let chat, _): chat
        case .talk(let project): project.id
        default: nil
        }
    }

    /// Where an alert leads from here. Nil until this phone knows the part it is about. A
    /// screen that shows it already stays, with what is being written there.
    func place(of ref: String, from here: Place?) -> Place? {
        let shown = chat(at: here)
        if let part = library?.parts.first(where: { Alerts.ref($0.id) == ref }) {
            // A part asked for here is the only one in its conversation.
            if case .new? = here, shown == part.project.id { return here }
            if case .begun(_, part.id)? = here { return here }
            return .part(part.id)
        }
        if let part = library?.parts.first(where: { Alerts.ref($0.project.id) == ref }) {
            if library?.face(of: part.project.id)?.new != nil { return .talk(part.project) }
            if shown == part.project.id { return here }
            // Every part of a project shows its conversation, and the project's page does not.
            return .part((library?.parts(in: part.project.id).first ?? part).id)
        }
        if let begun = outbox.messages.first(where: { $0.begins && Alerts.ref($0.part ?? "") == ref }) { return .begun(begun.chat, begun.part ?? "") }
        return outbox.messages.first { Alerts.ref($0.chat) == ref }.map { .new($0.chat) }
    }

#if THINGS
    // MARK: Things somebody made

    private var answered: (on: Connection?, told: [String: ThingBook.Answer]) = (nil, [:])
    private struct ThingList: Decodable { let things: [Thing] }

    /// The computer has this only when its relay takes such messages.
    private func refreshThings() {
        guard ops.contains("things.list"), let connection else { return things.offersNothing() }
        Task {
            guard let answer: ThingList = try? await connection.ask("things.list"), connection === self.connection else { return }
            await things.heard(answer.things, token: Alerts.shared.token)
            tellAnswers()
        }
    }

    /// Tells the computer what the person said, after the relay has it. Whatever got lost with
    /// a connection is told on the next one.
    func tellAnswers() {
        guard ops.contains("things.answer"), let connection else { return }
        if answered.on !== connection { answered = (connection, [:]) }
        for answer in things.answers where answered.told[answer.thing] != answer {
            answered.told[answer.thing] = answer
            Task { _ = try? await connection.ask("things.answer", answer, as: Connection.Nothing.self) }
        }
    }

    private func tellThings() {
        Task { await things.tidy(token: Alerts.shared.token) }
    }

    /// The question to put to the person now. None where no alert could arrive.
    var askingThing: Thing? { alertable && Alerts.shared.token != nil ? things.unanswered : nil }

    /// Yes to a thing, once iOS lets alerts through.
    func accept(_ thing: Thing) async throws(ThingBook.Trouble) {
        if Alerts.shared.answer != .yes { await Alerts.shared.ask() }
        guard Alerts.shared.answer == .yes else { throw .alertsOff }
        guard let token = Alerts.shared.token else { throw .unreachable }
        do {
            try await things.accept(thing, token: token)
            tellAnswers()
        } catch {
            if error == .changed || error == .gone { refreshThings() }
            throw error
        }
    }

    func decline(_ thing: Thing) {
        things.decline(thing)
        tellAnswers()
    }

    func stop(_ yes: ThingYes) async throws(ThingBook.Trouble) {
        try await things.stop(yes)
        tellAnswers()
    }
#endif

    // MARK: Conversations

    private struct ChatArgs: Encodable { let chat: String }
    private struct OpenArgs: Encodable {
        let chat: String
        let part: String?
        /// Left out for all of the project, so an older computer reads it as it always did.
        let own: Bool?
    }
    private struct HistoryArgs: Encodable {
        let chat: String
        let after: Int
        var sent: [String] = []
        var part: String?
    }

    /// The conversation of a part, or of one that was only just asked for. With an older computer all
    /// parts of a project share one.
    func talk(in project: String, about part: String?) -> Talk {
        library?.talk(in: project, about: part, begun: outbox.messages.contains { $0.begins && $0.part == part }) ?? Talk(chat: project)
    }

    /// Whether the agent is at work on this part, or on what it is a piece of.
    func works(on part: Part) -> Bool {
        working[part.project.id].map { !part.project.folder || ($0.part != nil && $0.part == library?.talker(of: part)) } ?? false
    }

    /// When something that waits in a project gets its turn: after the part that is being worked on, or what
    /// is said about the whole project. Nil when nothing is before it.
    func turn(of part: String?, in project: String) -> String? {
        guard let now = working[project], now.part ?? project != part else { return nil }
        let ahead = now.part.flatMap { id in library?.part(id)?.name ?? outbox.messages.first { $0.begins && $0.part == id }?.title }
        return "Starts after \(ahead ?? "the project chat")"
    }

    private func heard(_ now: [Working]) {
        let next = Dictionary(now.map { ($0.chat, $0) }, uniquingKeysWith: { $1 })
        guard next != working else { return }
        let quiet = Set(working.keys).subtracting(next.keys)
        working = next
        // A part that waited in line there is not about to start any more, and only the transcript says so.
        for chat in quiet where outbox.messages.contains(where: { $0.begins && $0.chat == chat && $0.state == .sent }) {
            Task { [connection] in
                guard let connection else { return }
                _ = try? await history(of: Talk(chat: chat), after: 0, connection)
            }
        }
    }

    /// A screen shows this conversation, until it says otherwise. A part and the pieces of
    /// an assembly share one, and a screen goes away after the next one came.
    /// `part` is the part on that screen: in a project each part has its own agent on the
    /// computer, so another part's screen opens the conversation again.
    func show(_ talk: Talk, part: String?) {
        guard !talk.chat.isEmpty else { return }
        if conversation?.talk != talk { conversation = Conversation(talk) }
        guard let conversation else { return }
        conversation.screens += 1
        Alerts.shared.clear(refs)
        let moved = conversation.part != part
        conversation.part = part
        guard conversation.screens == 1 else {
            if moved, reach == .connected { Task { await open(conversation) } }
            return
        }
        Task {
            if let kept = await saved.blob(talk.kept), conversation.rows.isEmpty,
                let history = try? JSONDecoder().decode(ChatHistory.self, from: kept)
            {
                conversation.read(history, all: true)
                conversation.lost()
            }
            if reach == .connected { await open(conversation) }
        }
    }

    func hide(_ talk: Talk) {
        guard let conversation, conversation.talk == talk else { return }
        conversation.screens -= 1
        guard conversation.screens <= 0 else { return }
        self.conversation = nil
        Task { [connection] in _ = try? await connection?.ask("chat.close", as: Connection.Nothing.self) }
    }

    /// What is going on first, because the transcript can wait behind a build.
    private func open(_ conversation: Conversation) async {
        guard let connection, let now: ChatNow = try? await connection.ask("chat.open", OpenArgs(chat: conversation.chat, part: conversation.part ?? conversation.talk.part, own: conversation.talk.part == nil ? nil : true)),
            conversation === self.conversation
        else { return }
        conversation.heard(now, first: true)
        takeBack(now)
        readConversation()
    }

    private func heard(_ now: ChatNow) {
        // The one on the screen before can still say something. Its last word comes before the answer to opening this one.
        guard let conversation, conversation.chat == now.chat, conversation.now != nil else { return }
        conversation.heard(now)
        takeBack(now)
    }

    /// Reads what the transcript gained. One read at a time, and one more when something
    /// changed meanwhile.
    private func readConversation() {
        unread = true
        guard !reading else { return }
        reading = true
        Task {
            defer { reading = false }
            while unread, let connection, let conversation {
                unread = false
                let all = !conversation.whole
                guard let more = try? await history(of: conversation.talk, after: all ? 0 : conversation.last, connection) else { break }
                guard conversation === self.conversation else {
                    unread = true
                    continue
                }
                conversation.read(more, all: all)
                if let data = try? JSONEncoder().encode(conversation.kept) { await saved.put(data, as: conversation.talk.kept) }
            }
        }
    }

    /// Reads a transcript, and with it what became of the messages sent there.
    private func history(of talk: Talk, after: Int, _ connection: Connection) async throws -> ChatHistory {
        let sent = outbox.messages.filter { $0.state == .sent && talk.has($0) }.map(\.id)
        let history: ChatHistory = try await connection.ask("chat.history", HistoryArgs(chat: talk.chat, after: after, sent: sent, part: talk.part))
        outbox.landed(Set(history.rows.map(\.id)), lost: history.lost ?? [])
        return history
    }

    /// Whether the person said yes to this agent, which they are asked once.
    func mayAsk(_ agent: Agent) -> Bool { agreed.contains(agent.id) }

    func agree(to agent: Agent) {
        agreed.insert(agent.id)
        UserDefaults.standard.set(Array(agreed), forKey: Self.agreedKey)
    }

    /// Takes a message. It goes out now, or when the computer is in reach.
    func send(_ text: String, photos: [Photo], files: [Attachment] = [], scan: Scan? = nil, to agent: Agent, chat: String, part: Part?) {
        let new = library?.parts.contains { $0.project.id == chat } != true
        add(text, photos: photos, files: files, scan: scan, to: agent, chat: chat, new: new, part: part.flatMap(named), talk: self.talk(in: chat, about: part?.id).part)
    }

    /// Starts a part in a project that is there, or says more about one that is on its way. The id is the
    /// part's from here on.
    func begin(_ part: String, in project: String, _ text: String, photos: [Photo], files: [Attachment] = [], scan: Scan? = nil, to agent: Agent) {
        add(text, photos: photos, files: files, scan: scan, to: agent, chat: project, new: begins(part, besides: nil), part: part, talk: part)
    }

    /// Whether a message still has to start this part: the computer has none, and no other message is on its way to.
    private func begins(_ part: String, besides id: String?) -> Bool {
        // Its first words in the transcript say that it is there, and the library can be a moment behind.
        let said = conversation?.talk.part == part && conversation?.rows.isEmpty == false
        return !said && library?.part(part) == nil && !outbox.messages.contains {
            if case .held = $0.state { return false }
            return $0.begins && $0.part == part && $0.id != id
        }
    }

    /// What the computer calls it. A new part changes its name with its first version and never its id, which
    /// an older computer doesn't take.
    private func named(_ part: Part) -> String? {
        !part.project.folder ? nil : library?.face(of: part.project.id)?.new == nil ? part.slug : part.id
    }

    /// Says something about a whole project, in its own conversation.
    func send(toAll project: String, _ text: String, photos: [Photo], files: [Attachment] = [], scan: Scan? = nil, to agent: Agent) {
        add(text, photos: photos, files: files, scan: scan, to: agent, chat: project, new: false, part: project, talk: project)
    }

    private func add(_ text: String, photos: [Photo], files: [Attachment], scan: Scan?, to agent: Agent, chat: String, new: Bool, part: String?, talk: String?) {
        let scans = scan.map { [$0] } ?? []
        let files = files + (scan?.attachments ?? [])
        let refs = files.isEmpty ? nil : files.map {
            let role: Outgoing.FileRef.Role? = $0.id == scan?.views?.id ? .views : ($0.id == scan?.original?.id ? .original : nil)
            return Outgoing.FileRef(id: $0.id, name: $0.name, role: role)
        }
        outbox.add(
            Outgoing(
                chat: chat, text: text, scanCheck: scan?.check, photos: photos.map(\.id), scans: scans.isEmpty ? nil : scans.map(\.id), files: refs,
                agent: agent.id, new: new, part: part, talk: talk),
            photos: photos, scans: scans, files: files)
        deliver()
    }

    /// The computer takes a scan of an object, and this phone can make one.
    var scans: Bool { ops.contains("scan.begin") && ObjectScanScreen.possible }
    /// The computer takes files picked on this phone.
    var attaches: Bool { ops.contains("file.begin") }

    /// Sends what is waiting, in the order it was written.
    private func deliver() {
        guard !delivering, reach == .connected else { return }
        delivering = true
        Task {
            defer { delivering = false }
            var tries = 0
            while let connection, reach == .connected, let next = outbox.messages.first(where: \.unsent) {
                do {
                    for id in next.photos {
                        guard let photo = outbox.photo(id) else { continue }
                        try await connection.send(photo)
                    }
                    for id in next.scans ?? [] {
                        guard let scan = outbox.scan(id) else { continue }
                        try await connection.send(scan)
                    }
                    for ref in next.files ?? [] {
                        guard let file = outbox.file(ref) else { continue }
                        try await connection.send(file)
                    }
                    outbox.mark(next.id, .handing)
                    _ = try await connection.ask("chat.send", SendArgs(next), as: Connection.Nothing.self)
                    outbox.mark(next.id, .sent)
                    tries = 0
                } catch let refusal as Connection.Refusal {
                    tries += 1
                    switch refusal.code {
                    // Nothing says when the engine is up, so this asks again.
                    case "starting": try? await Task.sleep(for: .seconds(3))
                    case _ where (refusal.code.hasPrefix("photo_") || refusal.code.hasPrefix("scan_") || (refusal.code.hasPrefix("file_") && refusal.code != "file_size")) && tries < 3: break
                    default:
                        tries = 0
                        outbox.mark(next.id, .held(refusal.message))
                        // Who answers may be what changed.
                        if let answer = try? await hello(connection) { heard(answer) }
                    }
                } catch {
                    // The connection went. The next one starts here again.
                    return
                }
            }
        }
    }

    private struct SendArgs: Encodable {
        let chat, msg, text, agent: String
        let photos: [String]
        /// Left out when there is none, so a computer from before scans reads it as it always did.
        let scans: [String]?
        /// Left out when there is none, so a computer from before file attachments reads it as it always did.
        let files: [String]?
        let new: Bool
        let part: String?

        init(_ message: Outgoing) {
            (chat, msg, text, agent) = (message.chat, message.id, message.sentText, message.agent)
            (photos, scans, files, new, part) = (message.photos, message.scans, message.files?.map(\.id), message.new, message.part)
        }
    }

    /// Finds out what became of everything sent before, for the conversations no screen
    /// shows. A transcript can wait behind a build, so what is still to go does not.
    private func reconcile() async {
        deliver()
        for chat in Set(outbox.messages.filter { $0.state == .sent }.map(\.chat)) where chat != conversation?.chat || conversation?.talk.part != nil {
            guard let connection else { return }
            _ = try? await history(of: Talk(chat: chat), after: 0, connection)
        }
    }

    /// A turn that was stopped, or failed, leaves what waited behind it to whoever wrote it.
    private func takeBack(_ now: ChatNow) {
        for id in now.returned {
            Task { await takeBack(id, from: now.chat, because: "Not sent, because the turn before it did not finish.") }
        }
    }

    private struct UnsendArgs: Encodable { let chat, msg: String }
    private struct Taken: Decodable { let taken: Bool }

    private func takeBack(_ id: String, from chat: String, because why: String) async {
        guard let connection, let answer: Taken = try? await connection.ask("chat.unsend", UnsendArgs(chat: chat, msg: id)), answer.taken else { return }
        outbox.mark(id, .held(why))
    }

    /// Takes a message off the line, to change or to drop. Nil when it is already on its way.
    func take(_ message: Outgoing) async -> Outgoing? {
        if message.shared {
            await takeBack(message.id, from: message.chat, because: "Not sent.")
            guard case .held? = outbox.messages.first(where: { $0.id == message.id })?.state else { return nil }
        }
        return outbox.messages.first { $0.id == message.id }
    }

    /// Sends one that came back, as a new message, to whoever answers now.
    func sendAgain(_ message: Outgoing, to agent: Agent) {
        let photos = message.photos.compactMap(outbox.photo).map { Photo(saved: $0.data, id: .newID()) }
        let scans = (message.scans ?? []).compactMap(outbox.scan).map { Scan(data: $0.data) }
        let copied = (message.files ?? []).compactMap { ref in
            outbox.file(ref).map { (Attachment(name: $0.name, data: $0.data), ref.role) }
        }
        let files = copied.map { $0.0 }
        let refs = files.isEmpty ? nil : copied.map { Outgoing.FileRef(id: $0.0.id, name: $0.0.name, role: $0.1) }
        // What it was to start can be there by now.
        let new = message.begins ? begins(message.part ?? "", besides: message.id) : message.new
        outbox.remove(message.id)
        outbox.add(
            Outgoing(
                chat: message.chat, text: message.text, scanCheck: message.scanCheck, photos: photos.map(\.id), scans: scans.isEmpty ? nil : scans.map(\.id),
                files: refs, agent: agent.id, new: new, part: message.part, talk: message.talk),
            photos: photos, scans: scans, files: files)
        deliver()
    }

    func stop(_ chat: String) {
        Task { [connection] in _ = try? await connection?.ask("chat.stop", ChatArgs(chat: chat), as: Connection.Nothing.self) }
    }

    /// Asks the last message again, once what stopped it is put right.
    func retry(_ chat: String) {
        Task { [connection] in _ = try? await connection?.ask("chat.retry", ChatArgs(chat: chat), as: Connection.Nothing.self) }
    }

    private struct AnswerArgs: Encodable {
        let chat: String
        let question: Int
        let option: String
    }

    func answer(_ question: ChatNow.Question, _ option: String, in chat: String) {
        Task { [connection] in
            _ = try? await connection?.ask("chat.answer", AnswerArgs(chat: chat, question: question.id, option: option), as: Connection.Nothing.self)
        }
    }

    private struct SizeArgs: Encodable {
        let chat, ask, msg, agent: String
        let size, unit, how, part: String?
        let skip: Bool
    }
    private struct SizeAnswer: Decodable { let say: String? }

    /// Answers a card that asked for a size, or says it is not known, or skips it. The computer records it
    /// at once. `id` names the answer, so sending it again after a lost reply is safe.
    func answer(_ ask: ChatAsk, size: String?, unit: String, how: String?, skip: Bool, id: String, to agent: Agent, talk: Talk, part: Part?) async throws {
        guard let connection else { throw Connection.Closed() }
        let chat = talk.chat
        let part = talk.part == chat ? chat : part.flatMap(named)
        let args = SizeArgs(chat: chat, ask: ask.id, msg: id, agent: agent.id, size: size, unit: size == nil ? nil : unit, how: size == nil ? nil : how, part: part, skip: skip)
        let answer: SizeAnswer
        do {
            answer = try await connection.ask("chat.size", args)
        } catch let refusal as Connection.Refusal {
            // Who answers may be what changed, or somebody answered first.
            if let now = try? await hello(connection) { heard(now) }
            readConversation()
            throw refusal
        }
        // The last one sends them all, as words of this phone's like any other.
        if let say = answer.say, !outbox.messages.contains(where: { $0.id == id }), conversation?.rows.contains(where: { $0.id == id }) != true {
            outbox.add(Outgoing(id: id, chat: chat, text: say, photos: [], agent: agent.id, new: false, part: part, talk: talk.part, state: .sent), photos: [])
        }
        readConversation()
    }

    // MARK: Pairing

    private struct PairArgs: Encodable {
        let proof: String
        let name: String
    }

    private struct PairAnswer: Decodable { let name: String }

    enum PairingTrouble: LocalizedError {
        case used, away, offline, wrong, busy

        var errorDescription: String? {
            switch self {
            case .used: "That code no longer works. Each one works once, for five minutes. Make a new one on your computer."
            case .away: "Can't reach your computer. Check that nurb is open there and still showing the code."
            case .offline: "There is no internet connection here."
            case .wrong: "That code isn't right, or it ran out. Check the code on your computer."
            case .busy: "Too many tries. Wait a minute, then try again."
            }
        }
    }

    private struct Found: Decodable {
        let room: String
        let key: String
    }

    /// Finds the computer showing these six letters, then pairs with it.
    func pair(typed: String) async throws {
        guard let typed = PairingCode.tidy(typed) else { throw PairingTrouble.wrong }
        guard online else { throw PairingTrouble.offline }
        var components = URLComponents(url: relay.appending(path: "v1/code"), resolvingAgainstBaseURL: false)!
        components.scheme = components.scheme == "ws" ? "http" : "https"
        var request = URLRequest(url: components.url!, timeoutInterval: 15)
        request.setValue(PairingCode.find(typed: typed), forHTTPHeaderField: "X-Nurb-Code")
        let (body, answer) = try await URLSession.shared.data(for: request)
        switch (answer as? HTTPURLResponse)?.statusCode {
        case 200: break
        case 404: throw PairingTrouble.wrong
        case 429: throw PairingTrouble.busy
        default: throw PairingTrouble.away
        }
        let found = try JSONDecoder().decode(Found.self, from: body)
        let room = stride(from: 0, to: found.room.count, by: 2).compactMap {
            UInt8(found.room.dropFirst($0).prefix(2), radix: 16)
        }
        guard room.count == 32, let key = Data(base64URL: found.key), key.count == 32 else { throw PairingTrouble.away }
        try await pair(PairingCode(room: Data(room), computerKey: key, secret: PairingCode.secret(typed: typed)))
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
            case .changed, .chat, .place: break
            }
        }
        guard paired else { throw PairingTrouble.away }
        // Connecting the same computer again keeps what was written for it.
        await forget(outbox: self.computer?.room != computer.room)
        try Keychain.write(computer)
        self.computer = computer
        appeared()
    }

    /// Tells the computer, when it is in reach, and forgets everything here.
    func forget(outbox forgetting: Bool = true) async {
        if reach == .connected, let connection {
            _ = try? await connection.ask("unpair", as: Connection.Nothing.self)
        }
        disappeared()
        #if THINGS
            things.forget()
        #endif
        Alerts.shared.leave()
        Keychain.clear()
        computer = nil
        library = nil
        lastConnected = nil
        agent = nil
        (ops, measures, alertable, alerting) = ([], [], false, false)
        working = [:]
        conversation = nil
        if forgetting { outbox.clear() }
        agreed = []
        UserDefaults.standard.removeObject(forKey: Self.agreedKey)
        UserDefaults.standard.removeObject(forKey: Self.agentKey)
        seen = ("", 0)
        UserDefaults.standard.removeObject(forKey: Self.lastConnectedKey)
        try? FileManager.default.removeItem(at: Self.shared)
        await saved.forget()
        bench.forget()
    }

    /// A pairing link that opened the app, or the share extension saying it left photos.
    func open(_ url: URL) {
        if url.scheme == "nurb" { return bringIn() }
        guard let code = PairingCode(url.absoluteString) else { return }
        asking = code
    }

    /// Takes what the share extension left. Without a computer they wait there, for after pairing.
    private func bringIn() {
        guard computer != nil else { return }
        Task {
            let pictures = await Task.detached { Inbox.take() }.value
            bring(pictures)
        }
    }

    /// Photos from outside the app, made ready the way the camera's are.
    func bring(_ pictures: [Data]) {
        guard !pictures.isEmpty else { return }
        Task {
            let photos = await Task.detached { pictures.compactMap { Photo($0) } }.value
            brought += photos
        }
    }
}
