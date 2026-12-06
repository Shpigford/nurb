import Foundation
import Testing
@testable import nurb

/// What the share extension leaves is what the app takes, in order, and only once.
@Suite(.serialized) struct InboxTests {
    @Test func picturesComeBackInTheOrderTheyWereSharedAndOnlyOnce() throws {
        _ = Inbox.take()
        for (picture, name) in zip(["first", "second"], Inbox.names(2)) { try Inbox.put(Data(picture.utf8), as: name) }
        // A second share a moment later, which sorts after the first.
        Thread.sleep(forTimeInterval: 0.01)
        let file = FileManager.default.temporaryDirectory.appending(path: "third")
        try Data("third".utf8).write(to: file)
        try Inbox.put(copying: file, as: Inbox.names(1)[0])
        #expect(Inbox.take() == ["first", "second", "third"].map { Data($0.utf8) })
        #expect(Inbox.take().isEmpty)
    }

    @Test func tenOrMorePicturesInOneShareKeepTheirOrder() throws {
        _ = Inbox.take()
        let pictures = (0..<11).map { Data("\($0)".utf8) }
        for (picture, name) in zip(pictures, Inbox.names(pictures.count)) { try Inbox.put(picture, as: name) }
        #expect(Inbox.take() == pictures)
    }

    @Test func twoReadersAtOnceNeverGetTheSamePictures() async throws {
        _ = Inbox.take()
        let pictures = (0..<3).map { Data(repeating: UInt8($0), count: 1_000_000) }
        for (picture, name) in zip(pictures, Inbox.names(pictures.count)) { try Inbox.put(picture, as: name) }
        async let one = Task.detached { Inbox.take() }.value
        async let two = Task.detached { Inbox.take() }.value
        let (a, b) = await (one, two)
        #expect((a + b).count == 3)
    }
}
