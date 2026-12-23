import Foundation
import Testing
@testable import nurb

/// The demo is files the app once saved, so a change to what it saves has to show up here
/// and not on the phone of somebody who has just installed it.
@MainActor struct DemoTests {
    @Test func everyPartOpensWithItsConversation() async throws {
        let demo = await AppState.demo()
        #expect(demo.reach == .demo)
        #expect(demo.computer == nil)
        // Nobody answers there, so there is nothing to write to.
        #expect(demo.agent == nil)
        let parts = try #require(demo.library).parts
        #expect(parts.count == 3)
        for part in parts {
            #expect(part.headline == "Ready to print")
            #expect(part.link == nil)
            _ = try Solid(await demo.blob(try #require(part.glb)))
            for picture in [part.picture, part.pictureDark] { #expect(try await !demo.blob(#require(picture)).isEmpty) }
            let data = try await demo.blob("chat.\(part.project.id)")
            let chat = try JSONDecoder().decode(ChatHistory.self, from: data)
            #expect(chat.rows.first?.mine == true)
            #expect(chat.rows.last?.text?.isEmpty == false)
            // The computer has no sliders for sizes any more, so a conversation that sends people to one is out of date.
            #expect(!chat.rows.contains { $0.text?.localizedCaseInsensitiveContains("slider") == true })
            #expect(chat.asks?.isEmpty != false)
        }
    }
}
