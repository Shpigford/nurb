import Foundation
import Testing
@testable import nurb

/// What a phone at the workbench goes by when nobody else can tell it.
@MainActor struct BenchTests {
    private let steps = """
        {"title":"Desk clock","of":3,"place":null,"steps":[
         {"id":"parts","where":"here","title":"Get these ready.","say":"","groups":[{"title":"Buy these","say":"Glue.","things":[{"count":2,"name":"Screw","picture":{"light":"step.a","dark":"step_dark.a","size":[80,60]}}]}]},
         {"id":"wire-4","where":"here","n":1,"title":"Blue wire.","say":"Push it in.","joints":8,"takes":[{"count":4,"name":"M3 screw"}],"use":"Hex key","pictures":[{"light":"step.b","dark":"step_dark.b","size":[360,380]}]},
         {"id":"code","where":"code","n":2,"title":"Take it to your computer.","say":"","done":{"title":"The code is on it.","say":"","picture":{"light":"step.c","dark":"step_dark.c","size":[360,380]}}},
         {"id":"new","where":"something later","n":3,"title":"Sing.","say":""},
         {"id":"done","where":"here","title":"Compare.","say":""}]}
        """
    private func read() throws -> BuildSteps { try JSONDecoder.nurb.decode(BuildSteps.self, from: Data(steps.utf8)) }

    @Test func aStepSaysWhatItTakesAndWhereItIsDone() throws {
        let steps = try read()
        #expect(steps.steps.map(\.way) == [.here, .here, .code, .computer, .here])
        #expect(steps.steps[1].need == "4 × M3 screw, Hex key")
        #expect(steps.steps[1].next == "All 8 are good")
        #expect(steps.pictures == ["step.a", "step_dark.a", "step.b", "step_dark.b", "step.c", "step_dark.c"])
        // The last page is the last one, whatever the computer calls it, and a step that is gone is the start.
        #expect(steps.index(of: StepPlace(step: "closing", end: "last")) == 4)
        #expect(steps.index(of: StepPlace(step: "gone", n: 2)) == 0)
        #expect(steps.place(at: 2) == StepPlace(step: "code", n: 2, of: 3, computer: true))
    }

    @Test func theLaterMoveCountsAndNoneIsLost() throws {
        let folder = URL.temporaryDirectory.appending(path: UUID().uuidString)
        let bench = Bench(folder: folder)
        bench.heard("p", StepPlace(step: "wire-4", n: 1, of: 3, moved: 100))
        bench.heard("p", StepPlace(step: "code", n: 2, of: 3, moved: 90))
        #expect(bench.job("p")?.place?.step == "wire-4")
        // It is still there after the app was closed, with no computer in reach.
        let again = Bench(folder: folder)
        again.load()
        #expect(again.jobs == bench.jobs)
        bench.heard("p", StepPlace(step: "done", end: "last", moved: 110))
        #expect(bench.jobs.isEmpty)
    }
}
