import Foundation

/// The things that may send messages to this phone. A yes counts only here: the phone tells
/// the relay itself, and can take it back when the computer is gone.
@MainActor @Observable
final class ThingBook {
    enum Trouble: Error { case alertsOff, unreachable, changed, gone }

    /// Every yes, those that are over and the relay hasn't heard so included.
    private var yeses: [ThingYes] = []
    /// What the computer has, as it last said.
    private(set) var offered: [Thing] = []
    /// The lists the person said "Not now" to, or stopped.
    private var declined: Set<String> = []
    /// What has a yes here and isn't on the computer's list.
    private var missing: Set<String> = []
    private(set) var messages: [String: [ThingMessage]] = [:]

    /// Which computer these are from. Set by AppState, and nil without one.
    @ObservationIgnored var computer: Computer?
    private let store: Things?
    private let relay: URL
    private let session: URLSession
    /// The relay hears one word at a time, so a yes sent again never lands after a no.
    private var line: Task<Void, Never>?

    private static let declinedKey = "declined things"

    init(relay: URL, store: Things? = Things.shared, session: URLSession = .shared) {
        (self.relay, self.store, self.session) = (relay, store, session)
    }

    /// Without the shared folder no sentence could be put into an alert, so nothing is offered.
    var possible: Bool { store != nil }

    func load() {
        guard let store else { return }
        yeses = store.yeses()
        declined = Set(UserDefaults.standard.stringArray(forKey: Self.declinedKey) ?? [])
        read()
    }

    /// Reads what came, from the alerts iOS still shows too, in case one was never opened up.
    func read(_ delivered: [(info: [AnyHashable: Any], came: Date)] = []) {
        guard let store else { return }
        for alert in delivered { store.took(alert.info, came: alert.came) }
        messages = Dictionary(active.map { ($0.thing, store.messages(of: $0.thing)) }, uniquingKeysWith: { $1 })
    }

    // MARK: What the screens show

    var active: [ThingYes] { yeses.filter { !$0.ended } }
    func yes(to thing: String) -> ThingYes? { active.first { $0.thing == thing } }
    /// The computer's things that don't send here.
    var others: [Thing] { offered.filter { yes(to: $0.thing) == nil } }
    var any: Bool { !active.isEmpty || !offered.isEmpty }

    /// What to ask about next: a new thing, or one whose sentences are others by now.
    var unanswered: Thing? { offered.first { !declined.contains($0.list) && yes(to: $0.thing)?.now.list != $0.list } }
    /// The sentences the person hasn't said yes to yet, for a thing that has a yes.
    func changed(_ yes: ThingYes) -> Thing? { offered.first { $0.thing == yes.thing && $0.list != yes.now.list } }

    /// What the person said about the things as they are now, which the computer waits for.
    var answers: [Answer] {
        offered.compactMap { thing in
            if yes(to: thing.thing)?.now.list == thing.list { return Answer(thing: thing.thing, list: thing.list, yes: true) }
            return declined.contains(thing.list) ? Answer(thing: thing.thing, list: thing.list, yes: false) : nil
        }
    }

    struct Answer: Encodable, Equatable, Sendable {
        let thing, list: String
        let yes: Bool
    }

    // MARK: What the computer says

    /// The things it has now. One can be missing for a moment, while the relay hasn't taken its
    /// new sentences yet, so whether it is gone is the relay's to say.
    func heard(_ things: [Thing], token: String?) async {
        guard possible else { return }
        offered = things.compactMap(\.checked)
        let gone = Set(active.map(\.thing)).subtracting(things.map(\.thing)), news = gone.subtracting(missing)
        missing = gone
        if !news.isEmpty { await tidy(token: token, sure: news) }
    }

    func offersNothing() { offered = [] }

    // MARK: Yes and no

    func decline(_ thing: Thing) {
        declined.insert(thing.list)
        UserDefaults.standard.set(Array(declined), forKey: Self.declinedKey)
    }

    func accept(_ thing: Thing, token: String) async throws(Trouble) {
        guard let computer, let store else { throw .unreachable }
        let status: Int? = await inLine { [self] in
            // Written down as over before the relay hears of it, so a yes whose answer got lost is ended later and never forgotten.
            if yes(to: thing.thing) == nil {
                yeses.append(ThingYes(thing: thing.thing, room: computer.roomID, stop: Self.key(), lists: [thing], token: token, told: .now, ended: true))
                guard (try? store.keep(yeses)) != nil else { yeses.removeLast(); return nil }
            }
            guard let stop = (yes(to: thing.thing) ?? yeses.last { $0.thing == thing.thing })?.stop else { return nil }
            let status = await follow(thing, stop: stop, token: token, computer)
            guard status == 204, self.computer?.joinToken == computer.joinToken, let i = yeses.firstIndex(where: { $0.stop == stop }) else { return status == 204 ? nil : status }
            yeses[i].lists = Array(([thing] + yeses[i].lists.filter { $0.list != thing.list }).prefix(3))
            (yeses[i].token, yeses[i].told, yeses[i].ended) = (token, .now, false)
            declined.subtract([thing.list])
            UserDefaults.standard.set(Array(declined), forKey: Self.declinedKey)
            return (try? store.keep(yeses)) == nil ? nil : 204
        }
        read()
        if status == 204 { return }
        Task { await tidy() }
        switch status {
        case 409: throw .changed
        case 403, 404: throw .gone
        default: throw .unreachable
        }
    }

    /// Ends a yes at the relay, and only then here, so the phone never says it is over while messages still come.
    func stop(_ yes: ThingYes) async throws(Trouble) {
        let done = await inLine { [self] in
            guard await unfollow(yes) else { return false }
            yeses.removeAll { $0.stop == yes.stop }
            try? store?.keep(yeses)
            return true
        }
        guard done else { throw .unreachable }
        (offered.filter { $0.thing == yes.thing } + yes.lists).forEach(decline)
        store?.forget(yes.thing)
        read()
    }

    /// The phone leaves its computer: everything is over, and the relay hears so now or later.
    func forget() {
        for i in yeses.indices { end(i) }
        try? store?.keep(yeses)
        (offered, messages, declined, missing) = ([], [:], [], [])
        UserDefaults.standard.removeObject(forKey: Self.declinedKey)
        Task { await tidy() }
    }

    private func end(_ i: Int) {
        guard !yeses[i].ended else { return }
        yeses[i].ended = true
        store?.forget(yeses[i].thing)
    }

    /// Tells the relay what it hasn't heard: a yes that is over, and what Apple calls this phone now.
    /// Once a day it hears each yes again, because one it lost would mean silence about a warm freezer.
    /// `sure` names the things to ask about right now.
    func tidy(token: String? = nil, sure: Set<String> = []) async {
        await inLine { [self] in
            for yes in yeses.filter(\.ended) where await unfollow(yes) { yeses.removeAll { $0.stop == yes.stop } }
            if let token, let computer {
                for yes in active where yes.room == computer.roomID && (sure.contains(yes.thing) || yes.token != token || yes.told.timeIntervalSinceNow < -86400) {
                    let status = await follow(yes.now, stop: yes.stop, token: token, computer)
                    guard let i = yeses.firstIndex(where: { $0.stop == yes.stop }) else { continue }
                    // It has no such yes any more, so this phone doesn't claim one. The computer's list brings the question back.
                    if status == 403 || status == 404 { end(i) }
                    if status == nil { missing.remove(yes.thing) }
                    if status == 204 { (yeses[i].token, yeses[i].told) = (token, .now) }
                }
            }
            try? store?.keep(yeses)
        }
        read()
    }

    // MARK: The relay

    private func inLine<Answer: Sendable>(_ work: @escaping @MainActor () async -> Answer) async -> Answer {
        let before = line
        let task = Task { @MainActor in
            await before?.value
            return await work()
        }
        line = Task { _ = await task.value }
        return await task.value
    }

    private static func key() -> String { Data((0..<32).map { _ in UInt8.random(in: 0...255) }).base64URL }

    private struct Follow: Encodable { let thing, list, token, env, stop: String }

    private func follow(_ thing: Thing, stop: String, token: String, _ computer: Computer) async -> Int? {
        await call("PUT", room: computer.roomID, key: computer.joinToken, Follow(thing: thing.thing, list: thing.list, token: token, env: Alerts.env, stop: stop))
    }

    private func unfollow(_ yes: ThingYes) async -> Bool {
        await call("DELETE", room: yes.room, key: yes.stop, nil) == 204
    }

    private func call(_ method: String, room: String, key: String, _ body: Follow?) async -> Int? {
        var parts = URLComponents(url: relay.appending(path: "v1/follow"), resolvingAgainstBaseURL: false)!
        parts.scheme = parts.scheme == "ws" ? "http" : "https"
        var request = URLRequest(url: parts.url!, timeoutInterval: 15)
        request.httpMethod = method
        request.setValue("Bearer \(key)", forHTTPHeaderField: "Authorization")
        request.setValue(room, forHTTPHeaderField: "X-Nurb-Room")
        request.httpBody = body.flatMap { try? JSONEncoder().encode($0) }
        guard let answer = (try? await session.data(for: request))?.1 as? HTTPURLResponse, answer.isFromRelay else { return nil }
        return answer.statusCode
    }
}
