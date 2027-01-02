import Foundation
import Testing

@testable import nurb

private func part(
    _ slug: String, project: String? = nil, assembly: String? = nil, state: Part.State = .built,
    verdict: Part.Verdict = .pass, checks: Int = 0, size: [Double]? = [94, 100.64, 42], built: String? = nil, glb: String? = "glb"
) -> Part {
    Part(
        id: slug, name: slug, slug: slug,
        project: .init(id: project ?? slug, name: project ?? slug, folder: project != nil),
        assembly: assembly, state: state, verdict: verdict, checks: checks, sizeMm: size, builtAt: built, revision: 1,
        glb: glb, picture: nil, pictureDark: nil, link: nil)
}

struct LibraryTests {
    @Test func anAlertNamesAPartTheWayTheComputerDoes() {
        // ops.rs has the same two lines.
        #expect(Alerts.ref("0123456789abcdef0123456789abcdef") == "adb13b88b2b148cab03bc17873e1abfe")
    }

    @Test func readsWhatTheComputerSends() throws {
        let sent = #"{"parts":[{"id":"p1","name":"Rail bracket","slug":"rail_bracket","project":{"id":"a","name":"Shelf","folder":true},"assembly":null,"state":"built","verdict":"warn","checks":2,"size_mm":[10,20.04,3.5],"built_at":"2026-12-02T21:31:24.079964+00:00","revision":3,"glb":"glb.a.rail_bracket.r","picture":"picture.a.rail_bracket.r","picture_dark":null,"new_field":1}]}"#
        let library = try JSONDecoder.nurb.decode(Library.self, from: Data(sent.utf8))
        let part = try #require(library.parts.first)
        #expect(part.size == "10 × 20 × 3.5 mm")
        #expect(part.headline == "Ready to print")
        #expect(abs(try #require(part.built).timeIntervalSince1970 - 1_796_247_084.08) < 0.01)
        // And it survives being saved and read again.
        #expect(try JSONDecoder().decode(Library.self, from: JSONEncoder().encode(library)) == library)
    }

    @Test func aProjectsCardShowsTheMainThingAndTheNewestPartWithAnOlderComputer() throws {
        let row = { (id: String, more: String) in
            #"{"id":"\#(id)","name":"\#(id)","slug":"\#(id)","project":{"id":"a","name":"Wall","folder":true},"state":"built","verdict":"pass","checks":0,"built_at":"\#(id)"\#(more)}"#
        }
        let parts = [row("1-pin", ""), row("2-holder", #","assembly":"3-scene","needs":"Needs 2 pins""#), row("3-scene", "")].joined(separator: ",")
        let read = { (more: String) in try JSONDecoder.nurb.decode(Library.self, from: Data("{\"parts\":[\(parts)]\(more)}".utf8)) }
        let old = try read("")
        #expect(old.main(of: "a").map(\.id) == ["3-scene"] && old.count(of: "a") == 2 && old.parts(in: "a").count == 2)
        let plain = try read(#","projects":[{"id":"a","main":["1-pin","gone"],"system":null}]"#)
        #expect(plain.main(of: "a").map(\.id) == ["1-pin"] && plain.count(of: "a") == 2)
        // A holder that a scene only shows is a part of its system by itself.
        let system = try read(#","projects":[{"id":"a","main":["3-scene"],"system":{"members":["1-pin","2-holder"],"picture":"w","picture_dark":"d"}}]"#)
        #expect(system.count(of: "a") == 2 && system.parts(in: "a").map(\.id) == ["3-scene", "2-holder", "1-pin"])
        #expect(system.face(of: "a")?.system?.pictureDark == "d" && system.part("2-holder")?.needs == "Needs 2 pins")
        #expect(try JSONDecoder().decode(Library.self, from: JSONEncoder().encode(system)) == system)
    }

    @Test func aPartHasItsOwnConversationOnlyWithAComputerThatCanGiveIt() throws {
        let face = { (new: String) in try JSONDecoder.nurb.decode(Library.Face.self, from: Data(#"{"id":"a","main":[],"system":null\#(new)}"#.utf8)) }
        let parts = [part("box", project: "a"), part("lid", project: "a", assembly: "box"), part("cup", project: "a"), part("hook")]
        let new = Library(parts: parts, projects: [try face(#","new":"yes""#)])
        #expect(new.talk(in: "a", about: "cup", begun: false) == Talk(chat: "a", part: "cup"))
        #expect(new.talk(in: "a", about: "lid", begun: false) == Talk(chat: "a", part: "box"))
        // One that is on its way, and one that is gone.
        #expect(new.talk(in: "a", about: "tray", begun: true).part == "tray" && new.talk(in: "a", about: "tray", begun: false).part == "a")
        // The project's own, which an older computer mixes into all of them.
        #expect(new.talk(in: "a", about: "a", begun: false) == Talk(chat: "a", part: "a"))
        #expect(new.talk(in: "hook", about: "hook", begun: false) == Talk(chat: "hook"))
        let old = Library(parts: parts, projects: [try face("")])
        #expect(old.talk(in: "a", about: "cup", begun: false) == Talk(chat: "a") && old.face(of: "a")?.new == nil)
        #expect(try face(#","new":"trust""#).new == .trust && face(#","new":"later""#).new == .trust)
        #expect(try JSONDecoder().decode(Library.self, from: JSONEncoder().encode(new)) == new, "so it is known offline")
    }

    @Test func aPartThatIsNotAllPrintedIsReadyToMake() throws {
        func read(_ verdict: String, _ more: String) throws -> Part {
            let sent = #"{"id":"p","name":"Box","slug":"box","project":{"id":"p","name":"Box","folder":false},"state":"built","verdict":"\#(verdict)","checks":0\#(more)}"#
            return try JSONDecoder.nurb.decode(Part.self, from: Data(sent.utf8))
        }
        let mixed = try read("pass", #","mixed":true"#)
        #expect(mixed.headline == "Ready to make" && mixed.note == "Ready to make")
        #expect(try read("fail", #","mixed":true"#).headline == "Needs a fix")
        // Printed, and from an older computer, which does not say.
        for more in [#","mixed":false"#, ""] {
            #expect(try read("pass", more).headline == "Ready to print" && read("pass", more).note == "Ready to print")
        }
    }

    @Test func aTimeWithoutMicrosecondsIsStillATime() {
        #expect(part("a", built: "2026-12-02T21:31:24+00:00").built != nil)
    }

    @Test func theFirstScreenHasAProjectOnceAndTheNewestFirst() {
        let library = Library(parts: [
            part("old", built: "2026-01-01"), part("draft", state: .draft, glb: nil), part("new", built: "2026-03-01"),
            part("bin", project: "Kitchen", built: "2026-02-01"), part("lid", project: "Kitchen", built: "2026-01-02"),
            part("box", built: "2026-01-15"), part("hinge", assembly: "box", built: "2026-04-01"),
        ])
        #expect(library.cards.map(\.id) == ["draft", "new", "Kitchen", "box", "old"])
        #expect(library.parts(in: "Kitchen").map(\.slug) == ["bin", "lid"])
        // Every part is somewhere: loose, in its project, or inside its assembly.
        let hinge = Library(parts: [part("box", project: "P"), part("hinge", project: "P", assembly: "box")])
        #expect(hinge.pieces(of: hinge.parts[0]).map(\.slug) == ["hinge"])
        #expect(hinge.parts(in: "P").map(\.slug) == ["box"])
    }

    @Test func eachStateSaysWhatItIs() {
        #expect(part("a").headline == "Ready to print")
        #expect(part("a").note == nil)
        // An older computer still says warn, which is ready to print.
        #expect(part("a", verdict: .warn, checks: 1).note == nil)
        #expect(part("a", verdict: .fail, checks: 1).headline == "Needs a fix")
        #expect(part("a", state: .failed, verdict: .fail).headline == "The last change did not build")
        #expect(part("a", state: .failed, verdict: .fail, glb: nil).headline == "The build did not work")
        #expect(part("a", state: .draft, verdict: .none, size: nil, glb: nil).note == "Not made yet")
    }
}

struct SavedTests {
    private func folder() -> URL { .temporaryDirectory.appending(path: UUID().uuidString) }

    @Test func readsABlobOnceAndKeepsIt() async throws {
        let saved = Saved(folder: folder())
        let reads = Counter()
        let read: @Sendable (String) async throws -> Data = { name in
            await reads.add()
            try await Task.sleep(for: .milliseconds(20))
            return Data(name.utf8)
        }
        async let a = saved.blob("x", from: read)
        async let b = saved.blob("x", from: read)
        #expect(try await [a, b] == [Data("x".utf8), Data("x".utf8)])
        #expect(try await saved.blob("x", from: read) == Data("x".utf8))
        #expect(await reads.count == 1)
    }

    @Test func dropsTheOldestWhenItIsFullAndEverythingWhenAsked() async throws {
        let saved = Saved(folder: folder(), most: 250)
        for name in ["a", "b", "c"] {
            _ = try await saved.blob(name) { _ in Data(count: 100) }
            try await Task.sleep(for: .milliseconds(15))
        }
        _ = await saved.blob("a")
        await saved.trim()
        #expect(await saved.blob("a") != nil)
        #expect(await saved.blob("b") == nil)
        await saved.keep(Library(parts: [part("x")]))
        #expect(await saved.library()?.parts.count == 1)
        await saved.forget()
        #expect(await saved.library() == nil)
        #expect(await saved.blob("a") == nil)
    }
}

private actor Counter {
    var count = 0
    func add() { count += 1 }
}


@Test func printerStatusAndAlertDestinations() throws {
    let json = #"{"printers":[{"id":"a","name":"Studio","status":{"state":"printing","percent":62,"minutes_left":40}},{"id":"b","name":"Desk","status":null}]}"#
    let printers = try JSONDecoder.nurb.decode(Printers.self, from: Data(json.utf8)).printers
    #expect(printers.first?.status?.words == "Printing · 62% · 40 min left")
    #expect(printers.last?.status == nil)
    #expect(Printers.Status(state: "not_reachable", percent: 62, minutesLeft: 40).words == "Not reachable")
    #expect(Alerts.Destination(["kind": "print_finished", "ref": "a"]) == .library)
    #expect(Alerts.Destination(["kind": "print_stopped", "ref": "b"]) == .library)
    #expect(Alerts.Destination(["ref": "c"]) == .part("c"))
    #if THINGS
        let thing = String(repeating: "a", count: 32)
        #expect(Alerts.Destination(["kind": "thing_quiet", "thing": thing, "at": 1]) == .thing(thing))
    #endif
}
