import Foundation
import ImageIO
import Testing
import UIKit
import simd

@testable import nurb

@MainActor struct TalkTests {
    private func folder() -> URL { .temporaryDirectory.appending(path: UUID().uuidString) }

    private func picture(_ width: Int, _ height: Int) -> Data {
        let format = UIGraphicsImageRendererFormat()
        format.scale = 1
        let image = UIGraphicsImageRenderer(size: .init(width: width, height: height), format: format).image {
            UIColor.orange.setFill()
            $0.fill(.init(x: 0, y: 0, width: width, height: height))
        }
        // The way a camera writes it: turned, and saying where it was taken.
        let out = NSMutableData()
        let file = CGImageDestinationCreateWithData(out, "public.jpeg" as CFString, 1, nil)!
        let gps = [kCGImagePropertyGPSLatitude: 33.5, kCGImagePropertyGPSLatitudeRef: "N"] as [CFString: Any]
        CGImageDestinationAddImage(
            file, image.cgImage!, [kCGImagePropertyOrientation: 6, kCGImagePropertyGPSDictionary: gps] as CFDictionary)
        CGImageDestinationFinalize(file)
        return out as Data
    }

    @Test func aRowFromTheLibrarySaysSoAndAnOlderComputerSendsNoSteps() throws {
        let decoder = JSONDecoder()
        decoder.keyDecodingStrategy = .convertFromSnakeCase
        let row = try decoder.decode(ChatRow.self, from: Data(#"{"id":"a","seq":1,"mine":true,"text":"Make a clip","agent":null,"files":[],"from_library":true}"#.utf8))
        #expect(row.fromLibrary == true)
        let old = try decoder.decode(PartDetail.self, from: Data(#"{"findings":[]}"#.utf8))
        #expect(old.nextSteps == nil)
        let new = try decoder.decode(PartDetail.self, from: Data(#"{"findings":[],"next_steps":[{"id":"fix","label":"Fix this","say":"It is thin."},{"id":"print_file","label":"Get the print file"}]}"#.utf8))
        #expect(new.nextSteps?.map(\.say) == ["It is thin.", nil])
    }

    @Test func whatThePersonDidByHandIsNobodysWordsAndLeavesTheStepsAlone() throws {
        let decoder = JSONDecoder()
        decoder.keyDecodingStrategy = .convertFromSnakeCase
        let rows = try decoder.decode([ChatRow].self, from: Data(#"[{"id":"a","seq":1,"mine":false,"text":"The clip is ready.","agent":"Claude","files":[]},{"id":"b","seq":2,"mine":false,"text":"You added a 4 mm hole on the top.","agent":"You","files":[]}]"#.utf8))
        #expect(rows.map(\.did) == [false, true])
        let conversation = Conversation(Talk(chat: "c"))
        conversation.read(ChatHistory(rows: rows, last: 2, sizes: 0, planned: false), all: true)
        #expect(conversation.lastSaid?.id == "a")
    }

    @Test func aPhotoIsMadeSmallerAndUprightAndForgetsWhereItWasTaken() throws {
        let original = picture(3000, 1000)
        let read = { (data: Data) in
            CGImageSourceCopyPropertiesAtIndex(CGImageSourceCreateWithData(data as CFData, nil)!, 0, nil) as! [CFString: Any]
        }
        #expect(read(original)[kCGImagePropertyGPSDictionary] != nil)
        let photo = try #require(Photo(original))
        let made = read(photo.data)
        #expect(made[kCGImagePropertyPixelWidth] as? Int == 683 && made[kCGImagePropertyPixelHeight] as? Int == 2048)
        #expect(made[kCGImagePropertyGPSDictionary] == nil)
        #expect(photo.data.starts(with: [0xff, 0xd8, 0xff]) && photo.sha256.count == 64)
        #expect(Photo(Data("not a picture".utf8)) == nil)
    }

    @Test func aMessageWaitsThroughARestartAndGoesOnceItIsInTheTranscript() throws {
        let folder = folder()
        let photo = try #require(Photo(picture(40, 40)))
        let outbox = Outbox(folder: folder)
        let message = Outgoing(chat: .newID(), text: "a clip", photos: [photo.id], agent: "claude", new: true, part: nil)
        outbox.add(message, photos: [photo])
        outbox.mark(message.id, .sent)

        let again = Outbox(folder: folder)
        again.load()
        #expect(again.messages.first?.state == .sent && again.photo(photo.id)?.data == photo.data)
        again.landed([.newID()])
        #expect(again.messages.count == 1)
        again.landed([message.id])
        #expect(again.messages.isEmpty && again.photo(photo.id) == nil)
    }

    @Test func lateHistoryKeepsTheReasonAQueuedMessageWasReturned() {
        let outbox = Outbox(folder: folder())
        let stopped = Outgoing(chat: .newID(), text: "red", photos: [], agent: "claude", new: false, part: nil)
        let missing = Outgoing(chat: stopped.chat, text: "blue", photos: [], agent: "claude", new: false, part: nil)
        for message in [stopped, missing] {
            outbox.add(message, photos: [])
            outbox.mark(message.id, .sent)
        }
        outbox.mark(stopped.id, .held("Stopped"))
        outbox.landed([], lost: [stopped.id, missing.id])
        #expect(outbox.messages.map(\.state) == [.held("Stopped"), .held("Not sent. Your computer no longer has it.")])
    }

    @Test func aScanWaitsWithItsMessageAndAMessageFromBeforeScansStillReads() throws {
        let folder = folder()
        let scan = Scan(data: try #require(Scan.stl(obj: "v 0 0 0\nv 1 0 0\nv 0 1 0\nf 1 2 3\n")))
        let outbox = Outbox(folder: folder)
        let message = Outgoing(chat: .newID(), text: "", photos: [], scans: [scan.id], agent: "claude", new: true, part: nil)
        outbox.add(message, photos: [], scans: [scan])
        let again = Outbox(folder: folder)
        again.load()
        #expect(again.messages.first?.scans == [scan.id] && again.scan(scan.id) == scan)
        again.landed([message.id])
        #expect(again.scan(scan.id) == nil)

        let old = #"[{"id":"a","chat":"b","text":"hi","photos":[],"agent":"claude","new":false,"state":{"waiting":{}}}]"#
        try Data(old.utf8).write(to: folder.appending(path: "messages.json"))
        let kept = Outbox(folder: folder)
        kept.load()
        #expect(kept.messages.first?.text == "hi" && kept.messages.first?.scans == nil && kept.messages.first?.files == nil)
    }

    @Test func aPickedFileWaitsWithItsMessageAndReadsCleanly() throws {
        let folder = folder()
        try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
        let specURL = folder.appending(path: "bracket-spec.md")
        let body = Data("# Bracket Spec\n- Width: 42 mm\n".utf8)
        try body.write(to: specURL)

        let picked = try Attachment.read(from: specURL)
        #expect(picked.name == "bracket-spec.md" && picked.data == body && picked.sha256.count == 64)

        let emptyURL = folder.appending(path: "empty.md")
        try Data().write(to: emptyURL)
        #expect(throws: Attachment.Problem.empty("empty.md")) { _ = try Attachment.read(from: emptyURL) }
        #expect(throws: Attachment.Problem.unreadable(folder.lastPathComponent)) { _ = try Attachment.read(from: folder) }
        #expect(Attachment.clean("../secret/spec.md") == "spec.md")
        #expect(Attachment.clean("spec\\v2.md") == "spec_v2.md")
        #expect(Attachment.clean("..") == "file")
        #expect(Attachment.clean("...") == "file")

        let outboxFolder = self.folder()
        let outbox = Outbox(folder: outboxFolder)
        let ref = Outgoing.FileRef(id: picked.id, name: picked.name)
        let message = Outgoing(chat: .newID(), text: "", photos: [], files: [ref], agent: "claude", new: true, part: nil)
        outbox.add(message, photos: [], files: [picked])

        let again = Outbox(folder: outboxFolder)
        again.load()
        #expect(again.messages.first?.files == [ref])
        #expect(again.file(ref) == picked)
        again.landed([message.id])
        #expect(again.file(ref) == nil)
    }

    @Test func aMessageThatStartsAPartInAProjectStaysInThatPartsConversation() throws {
        let outbox = Outbox(folder: folder())
        let (project, tray) = (String.newID(), String.newID())
        let starts = Outgoing(chat: project, text: "a tray", photos: [], agent: "claude", new: true, part: tray, talk: tray)
        let other = Outgoing(chat: project, text: "deeper", photos: [], agent: "claude", new: false, part: "cup", talk: "cup")
        // One kept by the version before this knows only its project.
        let kept = try JSONDecoder().decode(Outgoing.self, from: Data(#"{"id":"1","chat":"\#(project)","text":"red","photos":[],"agent":"claude","new":false,"part":"cup","state":{"waiting":{}}}"#.utf8))
        for message in [starts, other, kept] { outbox.add(message, photos: []) }
        #expect(starts.begins && !other.begins && !Outgoing(chat: project, text: "", photos: [], agent: "claude", new: true, part: nil).begins)
        #expect(outbox.messages.filter(Talk(chat: project, part: tray).has).map(\.text) == ["a tray", "red"])
        #expect(outbox.messages.filter(Talk(chat: project).has).count == 3 && !Talk(chat: "x").has(starts))
        #expect(Talk(chat: "a").kept == "chat.a" && Talk(chat: "a", part: "b").kept == "chat.a.b")
    }

    private func now(said: String = "[]", text: String = "", phase: String = "working", doing: String = "null") throws -> ChatNow {
        let json = """
            {"chat":"c","agent":{"id":"claude","label":"Claude","maker":"Anthropic"},"phase":"\(phase)","doing":\(doing),"quiet_s":3,
             "current":{"id":"m","text":"a clip","photos":1,"mine":true},"queue":[],"returned":["z"],
             "questions":[{"id":3,"title":"May I?","options":[{"optionId":"y","name":"Yes","kind":"allow_once"}]}],
             "trouble":null,"retry":false,"said":\(said),"text":"\(text)","notes":[],"later":1}
            """
        return try JSONDecoder.nurb.decode(ChatNow.self, from: Data(json.utf8))
    }

    @Test func nurbSpeaksAndTheModelIsNamedOnlyWhenItStarts() throws {
        #expect(try now().words(quiet: 3) == "nurb is thinking")
        #expect(try now().words(quiet: 130) == "nurb is thinking (2 min)")
        #expect(try now(text: "Th").words(quiet: 3) == "nurb is answering")
        #expect(try now(doing: #""building the part""#).words(quiet: 3) == "nurb is building the part")
        #expect(try now(phase: "starting").words(quiet: 3) == "Starting Claude")
    }

    /// The transcript can wait behind a build, and the words must not blink out meanwhile.
    @Test func finishedWordsStayUntilTheirRowIsHere() throws {
        let talk = Conversation(Talk(chat: "c"))
        talk.heard(try now(said: #"[{"id":"r1","text":"One."}]"#), first: true)
        talk.heard(try now(said: #"[{"id":"r2","text":"Two."}]"#, text: "Th"))
        #expect(talk.said.map(\.id) == ["r1", "r2"] && talk.now?.questions.first?.options.first?.optionId == "y" && talk.busy)
        let rows = [ChatRow(id: "r1", seq: 4, mine: false, text: "One.")]
        talk.read(.init(rows: rows, last: 4, sizes: 2, planned: false), all: true)
        #expect(talk.said.map(\.id) == ["r2"] && talk.rows.count == 1)
        // A second read that overlaps adds nothing twice, and opening again starts over.
        talk.read(.init(rows: rows, last: 4, sizes: 2, planned: false), all: false)
        #expect(talk.rows.count == 1)
        talk.heard(try now(), first: true)
        #expect(talk.said.isEmpty)
    }

    @Test func aReadTellsWhichSizesAreStillMissing() throws {
        let read = { (open: Bool) in
            try JSONDecoder.nurb.decode(ChatHistory.self, from: Data("""
                {"rows":[],"last":4,"sizes":0,"planned":false,"lost":[],"asks":[{"id":"a","name":"Rail width","measure":"Across it.",
                 "why":"It slides.","unit":"in","guess_mm":25.5,\(open ? #""diagram":"cG5n","# : "")"open":\(open),"guessed":false,"mm":\(open ? "null" : "31.75")}]}
                """.utf8))
        }
        let talk = Conversation(Talk(chat: "c"))
        talk.read(try read(true), all: true)
        #expect(talk.missing == 1 && talk.asks.first?.guessMm == 25.5 && talk.kept.asks == talk.asks)
        #expect(talk.asks.first?.diagram == "cG5n")
        // Answered on the computer, which adds no row.
        talk.read(try read(false), all: false)
        #expect(talk.missing == 0 && talk.asks.first?.mm == 31.75)
        #expect(talk.asks.first?.diagram == nil)
        talk.read(.init(rows: [], last: 4, sizes: 0, planned: false), all: false)
        #expect(talk.asks.isEmpty)
    }

    @Test func anAnswerKeepsItsNameUntilItIsInAndItsTextUntilTheNextQuestion() async {
        let ask = { ChatAsk(id: $0, name: "Rail width", measure: "", why: "", unit: "mm", guessMm: 25, open: true, guessed: false, mm: nil) }
        let sizing = Sizing()
        sizing.turn(to: ask("a"))
        var sent: [(String?, String)] = []
        let empty = await sizing.send(.size) { sent.append(($0, $1)) }
        #expect(!empty && sent.isEmpty)
        sizing.text = " two "
        let failed = await sizing.send(.size) { size, id in
            sent.append((size, id))
            throw Connection.Closed()
        }
        #expect(!failed && sizing.problem != nil && sizing.text == " two ")
        sizing.unit = "in"
        #expect(sizing.problem != nil)
        let done = await sizing.send(.guess) { sent.append(($0, $1)) }
        #expect(done && sent.map(\.0) == ["two", nil] && sent[0].1 == sent[1].1)
        sizing.turn(to: ask("b"))
        #expect(sizing.text.isEmpty && sizing.problem == nil && sizing.unit(for: ask("b")) == "in")
        _ = await sizing.send(.skip) { sent.append(($0, $1)) }
        #expect(sent[2].1 != sent[0].1)
    }

    @Test func anAgentsMarkdownReadsAsWords() {
        let text = """
            ## Sizes
            Every slot is **14 mm**
            wide now.

            - one
              and more
            2. two
            | Slot | Width |
            | --- | --- |
            | A | 14 |
            ```
            x = 1
            """
        #expect(
            Prose.read(text) == [
                .heading("Sizes"), .paragraph("Every slot is **14 mm** wide now."), .item("•", "one and more"), .item("2.", "two"),
                .paragraph("Slot, Width"), .paragraph("A, 14"), .code("x = 1"),
            ])
        #expect(String(Prose.inline("**14 mm** wide").characters) == "14 mm wide")
    }
}

struct ScanTests {
    /// A unit cube in metres with Y up, as Object Capture writes it: one quad, one triangle.
    private let obj = """
        # made by hand
        mtllib model.mtl
        v 0 0 0
        v 0.04 0 0
        v 0.04 0.03 0
        v 0 0.03 0
        v 0 0 -0.02
        vt 0.1 0.2
        vn 0 0 1
        f 1/1/1 2/1/1 3/1/1 4/1/1
        f -5//1 -4//1 -1//1
        f 1 2 9
        """

    private func corners(_ stl: Data) -> [SIMD3<Float>] {
        let count = Int(stl.withUnsafeBytes { $0.loadUnaligned(fromByteOffset: 80, as: UInt32.self) })
        return (0..<count).flatMap { t in
            (0..<3).map { c in
                let at = 84 + t * 50 + 12 + c * 12
                return stl.withUnsafeBytes { raw in
                    SIMD3((0..<3).map { raw.loadUnaligned(fromByteOffset: at + $0 * 4, as: Float.self) })
                }
            }
        }
    }

    @Test func turnsAnObjectCaptureModelIntoMillimetresWithZUp() throws {
        let stl = try #require(Scan.stl(obj: obj))
        let scan = Scan(data: stl)
        // The quad is a fan of two, the triangle one more, and a face naming a missing corner is left out.
        #expect(scan.triangles == 3)
        #expect(stl.count == 84 + 3 * 50)
        let points = corners(stl)
        let low = points.reduce(SIMD3<Float>(repeating: .infinity)) { simd_min($0, $1) }
        let high = points.reduce(SIMD3<Float>(repeating: -.infinity)) { simd_max($0, $1) }
        // 40 mm across X, 20 deep along Y (the OBJ's -Z), 30 tall along Z (the OBJ's Y).
        #expect(simd_distance(low, [0, 0, 0]) < 0.001)
        #expect(simd_distance(high, [40, 20, 30]) < 0.001)
        #expect(scan.sha256.count == 64)
    }

    @Test func aFileWithNoTrianglesIsNoScan() {
        #expect(Scan.stl(obj: "v 0 0 0\nv 1 0 0\n") == nil)
    }
}
