import Foundation
import Testing

@testable import nurb

private let freezer = String(repeating: "a", count: 32), first = String(repeating: "1", count: 32), second = String(repeating: "2", count: 32)

private func thing(_ list: String = first, name: String = "Freezer alarm", called: String = "the freezer alarm", _ says: [String] = ["The freezer is getting warm.", "The freezer is cold again."]) -> Thing {
    Thing(thing: freezer, list: list, name: name, called: called, says: says)
}

private func yes(_ lists: [Thing] = [thing()], ended: Bool = false) -> ThingYes {
    ThingYes(thing: freezer, room: "r", stop: "s", lists: lists, token: "t", told: .now, ended: ended)
}

private func alert(_ kind: String = "thing_says", list: String = first, say: Int = 1, at: Int = 1_798_459_200) -> [AnyHashable: Any] {
    ["kind": kind, "thing": freezer, "list": list, "say": say, "at": at]
}

private func store() -> Things { Things(folder: .temporaryDirectory.appending(path: "things-\(UUID().uuidString)")) }

struct ThingWordsTests {
    @Test func aThingIsCalledShorterOnlyWhereThatIsSure() {
        #expect(thing().short == "the alarm" && thing().yours == "Your alarm" && thing().itself == "the alarm itself")
        let basil = thing(name: "Basil", called: "Basil")
        #expect(basil.short == "Basil" && basil.yours == "Basil" && basil.itself == "Basil")
        #expect(thing(called: "the plant on the windowsill").yours == "Your plant on the windowsill")
        #expect(thing(called: "your lamp").yours == "Your lamp")
    }

    @Test func wordsAreCutAndAListAPhoneCannotShowIsNotOffered() throws {
        #expect(thing(first, ["Fine.\n\nReally"]).checked?.says == ["Fine. Really"])
        let long = try #require(thing(name: String(repeating: "n", count: 50), [String(repeating: "s", count: 200)]).checked)
        #expect(long.name.count == 40 && long.says[0].count == 120 && long.says[0].hasSuffix("…"))
        #expect(thing(first, []).checked == nil && thing(first, [" "]).checked == nil && thing("../../x").checked == nil)
    }

    @Test func silenceIsToldInThePhonesOwnTime() throws {
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = try #require(TimeZone(identifier: "Europe/Berlin"))
        let at = { (day: Int, hour: Int, minute: Int) in calendar.date(from: DateComponents(year: 2026, month: 12, day: day, hour: hour, minute: minute))! }
        let since = { (from: Date, now: Date) in ThingMessage.since(from, now: now, calendar, Locale(identifier: "en_GB")) }
        #expect(since(at(28, 15, 2), at(28, 18, 10)) == "3\u{a0}o’clock")
        #expect(since(at(28, 14, 57), at(28, 18, 10)) == "3\u{a0}o’clock")
        #expect(since(at(28, 0, 1), at(28, 3, 5)) == "12\u{a0}o’clock")
        #expect(since(at(28, 15, 20), at(28, 18, 30)) == "15:20")
        #expect(since(at(27, 15, 0), at(28, 18, 30)) == "yesterday at 15:00")
        #expect(since(at(25, 15, 20), at(28, 18, 30)) == "Friday at 15:20")
        #expect(since(at(2, 15, 20), at(28, 18, 30)) == "2 Dec at 15:20")
    }
}

struct ThingStoreTests {
    @Test func anAlertGetsTheSentenceThePersonSaidYesTo() throws {
        let store = store()
        try store.keep([yes()])
        let said = store.took(alert(say: 2))
        #expect(said?.name == "Freezer alarm" && said?.words == "The freezer is cold again.")
        #expect(store.took(alert("thing_quiet"))?.words.hasPrefix("Your alarm hasn’t said anything since ") == true)
        #expect(store.took(alert("thing_test"))?.name == "Freezer alarm")
    }

    @Test func aNumberOrAListItDoesNotKnowShowsNoSentence() throws {
        let store = store()
        try store.keep([yes()])
        #expect(store.took(alert(say: 3)) == nil && store.took(alert(say: 0)) == nil)
        #expect(store.took(alert(list: second)) == nil)
        // It is kept, and has words once the person says yes to them.
        let kept = store.messages(of: freezer)
        #expect(kept.count == 3 && kept.allSatisfy { $0.text == nil })
        #expect(kept.first { $0.list == second }?.words(yes([thing(second, ["Hello"]), thing()])) == "Hello")
    }

    @Test func theBoardMayStillHaveTheListFromBefore() throws {
        let store = store()
        try store.keep([yes([thing(second, ["Other"]), thing()])])
        #expect(store.took(alert())?.words == "The freezer is getting warm.")
        #expect(store.took(alert(list: second))?.words == "Other")
    }

    @Test func nothingIsShownOrKeptWithoutAYes() throws {
        let store = store()
        #expect(store.took(alert()) == nil)
        try store.keep([yes(ended: true)])
        #expect(store.took(alert()) == nil && store.messages(of: freezer).isEmpty)
        #expect(ThingMessage(["kind": "print_finished", "ref": "a"]) == nil)
        #expect(ThingMessage(["kind": "thing_says", "thing": "../x", "list": first, "say": 1, "at": 1]) == nil)
    }

    @Test func theLatestStayAndOneThatCameTwiceIsThereOnce() throws {
        let store = store()
        try store.keep([yes()])
        for i in 0..<14 { store.took(alert(at: 1_798_459_200 + i)); store.took(alert(at: 1_798_459_200 + i)) }
        let kept = store.messages(of: freezer)
        #expect(kept.count == Things.kept)
        #expect(kept.first?.at == Date(timeIntervalSince1970: 1_798_459_213))
    }
}

/// Answers for the relay, and remembers what it was asked.
private final class Relay: URLProtocol, @unchecked Sendable {
    nonisolated(unsafe) static var status = 204
    nonisolated(unsafe) static var page = false
    nonisolated(unsafe) static var asked: [(method: String, key: String)] = []
    static var session: URLSession {
        let settings = URLSessionConfiguration.ephemeral
        settings.protocolClasses = [Relay.self]
        return URLSession(configuration: settings)
    }

    override class func canInit(with _: URLRequest) -> Bool { true }
    override class func canonicalRequest(for request: URLRequest) -> URLRequest { request }
    override func stopLoading() {}
    override func startLoading() {
        Self.asked.append((request.httpMethod!, request.value(forHTTPHeaderField: "Authorization")!))
        if Self.status == 0 { return client!.urlProtocol(self, didFailWithError: URLError(.notConnectedToInternet)) }
        client!.urlProtocol(self, didReceive: HTTPURLResponse(url: request.url!, statusCode: Self.status, httpVersion: nil, headerFields: Self.page ? ["Content-Type": "text/html"] : nil)!, cacheStoragePolicy: .notAllowed)
        client!.urlProtocolDidFinishLoading(self)
    }
}

@MainActor @Suite(.serialized) struct ThingBookTests {
    let store = nurbTests.store()
    let book: ThingBook

    init() {
        UserDefaults.standard.removeObject(forKey: "declined things")
        (Relay.status, Relay.page, Relay.asked) = (204, false, [])
        book = ThingBook(relay: URL(string: "ws://relay.test")!, store: store, session: Relay.session)
        book.computer = Computer(code: PairingCode(room: Data(repeating: 7, count: 32), computerKey: Data(repeating: 8, count: 32), secret: Data(repeating: 9, count: 32)))
    }

    @Test func aYesCountsOnceTheRelayHasIt() async throws {
        await book.heard([thing()], token: "t")
        #expect(book.unanswered == thing() && book.answers.isEmpty)
        try await book.accept(thing(), token: "t")
        #expect(book.answers == [.init(thing: freezer, list: first, yes: true)])
        #expect(book.unanswered == nil && store.yeses().first?.ended == false)
        // Other sentences are another question, and the old ones stay good until then.
        await book.heard([thing(second, ["Other"])], token: "t")
        #expect(book.unanswered?.list == second)
        try await book.accept(thing(second, ["Other"]), token: "t")
        #expect(store.yeses().map { $0.lists.map(\.list) } == [[second, first]])
        #expect(Set(Relay.asked.map(\.method)) == ["PUT"])
    }

    @Test func aYesWhoseAnswerGotLostIsTakenBack() async throws {
        Relay.status = 0
        await #expect(throws: ThingBook.Trouble.unreachable) { try await book.accept(thing(), token: "t") }
        #expect(book.active.isEmpty && store.yeses().first?.ended == true)
        Relay.status = 204
        await book.tidy()
        #expect(store.yeses().isEmpty && Relay.asked.last?.method == "DELETE")
    }

    @Test func stoppingWorksWithoutTheComputerAndNeverPretends() async throws {
        await book.heard([thing()], token: "t")
        try await book.accept(thing(), token: "t")
        store.took(alert())
        Relay.status = 0
        await #expect(throws: ThingBook.Trouble.unreachable) { try await book.stop(book.active[0]) }
        #expect(book.active.count == 1)
        Relay.status = 204
        let stop = book.active[0].stop
        try await book.stop(book.active[0])
        #expect(Relay.asked.last! == ("DELETE", "Bearer \(stop)"))
        #expect(book.active.isEmpty && store.messages(of: freezer).isEmpty)
        // It isn't asked about again by itself, and is still there to turn on.
        #expect(book.unanswered == nil && book.others == [thing()])
        #expect(book.answers == [.init(thing: freezer, list: first, yes: false)])
    }

    @Test func aThingIsOverOnlyWhenTheRelaySaysSo() async throws {
        await book.heard([thing()], token: "t")
        try await book.accept(thing(), token: "t")
        // Missing from the computer's list for a moment, with its new sentences on the way.
        Relay.status = 409
        await book.heard([], token: "t")
        #expect(book.active.count == 1)
        await book.heard([], token: "t")
        #expect(Relay.asked.count == 2)
        await book.heard([thing()], token: "t")
        Relay.status = 404
        // A firewall on the way answers with a page, and that ends nothing.
        Relay.page = true
        await book.heard([], token: "t")
        #expect(book.active.count == 1)
        await book.heard([thing()], token: "t")
        Relay.page = false
        await book.heard([], token: "t")
        #expect(book.active.isEmpty && !book.any)
    }

    @Test func aNewAddressFromAppleGoesToTheRelayOnce() async throws {
        try await book.accept(thing(), token: "t")
        await book.tidy(token: "t")
        #expect(Relay.asked.count == 1)
        await book.tidy(token: "u")
        await book.tidy(token: "u")
        #expect(Relay.asked.count == 2 && store.yeses().first?.token == "u")
        // A relay that lost the yes means there is none, so this phone doesn't claim one.
        Relay.status = 404
        await book.tidy(token: "u", sure: [freezer])
        #expect(book.active.isEmpty)
    }

    @Test func leavingTheComputerEndsEverything() async throws {
        try await book.accept(thing(), token: "t")
        book.forget()
        #expect(book.active.isEmpty)
        await book.tidy()
        #expect(store.yeses().isEmpty)
    }
}
