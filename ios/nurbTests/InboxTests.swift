import Foundation
import Testing
@testable import nurb

/// What the share extension leaves is what the app takes, in order, and only once.
struct InboxTests {
    /// A folder of each test's own, because a build that is not signed has no shared one.
    private let folder = FileManager.default.temporaryDirectory.appending(path: "Inbox-\(UUID().uuidString)", directoryHint: .isDirectory)

    @Test func picturesComeBackInTheOrderTheyWereSharedAndOnlyOnce() throws {
        for (picture, name) in zip(["first", "second"], Inbox.names(2)) { try Inbox.put(Data(picture.utf8), as: name, in: folder) }
        // A second share a moment later, which sorts after the first.
        Thread.sleep(forTimeInterval: 0.01)
        let file = FileManager.default.temporaryDirectory.appending(path: "third")
        try Data("third".utf8).write(to: file)
        try Inbox.put(copying: file, as: Inbox.names(1)[0], in: folder)
        #expect(Inbox.take(from: folder) == ["first", "second", "third"].map { Data($0.utf8) })
        #expect(Inbox.take(from: folder).isEmpty)
    }

    @Test func tenOrMorePicturesInOneShareKeepTheirOrder() throws {
        let pictures = (0..<11).map { Data("\($0)".utf8) }
        for (picture, name) in zip(pictures, Inbox.names(pictures.count)) { try Inbox.put(picture, as: name, in: folder) }
        #expect(Inbox.take(from: folder) == pictures)
    }

    @Test func twoReadersAtOnceNeverGetTheSamePictures() async throws {
        let pictures = (0..<3).map { Data(repeating: UInt8($0), count: 1_000_000) }
        for (picture, name) in zip(pictures, Inbox.names(pictures.count)) { try Inbox.put(picture, as: name, in: folder) }
        async let one = Task.detached { Inbox.take(from: folder) }.value
        async let two = Task.detached { Inbox.take(from: folder) }.value
        let (a, b) = await (one, two)
        #expect((a + b).count == 3)
    }
}
