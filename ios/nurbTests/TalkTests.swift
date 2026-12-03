import Foundation
import ImageIO
import Testing
import UIKit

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

    private func now(said: String = "[]", text: String = "") throws -> ChatNow {
        let json = """
            {"chat":"c","agent":{"id":"claude","label":"Claude","maker":"Anthropic"},"phase":"working","doing":null,"quiet_s":3,
             "current":{"id":"m","text":"a clip","photos":1,"mine":true},"queue":[],"returned":["z"],
             "questions":[{"id":3,"title":"May I?","options":[{"optionId":"y","name":"Yes","kind":"allow_once"}]}],
             "trouble":null,"retry":false,"said":\(said),"text":"\(text)","notes":[],"later":1}
            """
        return try JSONDecoder.nurb.decode(ChatNow.self, from: Data(json.utf8))
    }

    /// The transcript can wait behind a build, and the words must not blink out meanwhile.
    @Test func finishedWordsStayUntilTheirRowIsHere() throws {
        let talk = Conversation(chat: "c")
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
                 "why":"It slides.","unit":"in","guess_mm":25.5,"open":\(open),"guessed":false,"mm":\(open ? "null" : "31.75")}]}
                """.utf8))
        }
        let talk = Conversation(chat: "c")
        talk.read(try read(true), all: true)
        #expect(talk.missing == 1 && talk.asks.first?.guessMm == 25.5 && talk.kept.asks == talk.asks)
        // Answered on the computer, which adds no row.
        talk.read(try read(false), all: false)
        #expect(talk.missing == 0 && talk.asks.first?.mm == 31.75)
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
