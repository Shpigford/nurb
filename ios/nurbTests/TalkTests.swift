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
