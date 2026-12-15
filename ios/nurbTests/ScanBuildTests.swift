import Foundation
import RealityKit
import Testing
@testable import nurb

@MainActor struct ScanBuildTests {
    private typealias Problem = ScanBuild.Problem

    private func shape() throws -> ScanModel {
        let data = try #require(Scan.stl(obj: "v 0 0 0\nv 0.01 0 0\nv 0 0.02 0.03\nf 1 2 3"))
        return try #require(ScanModel(stl: data))
    }

    @Test func firstSuccessSkipsRetry() async throws {
        let model = try shape()
        var modes = [ScanBuild]()
        let result = try await ScanBuild.run { mode in
            modes.append(mode)
            return model
        }
        #expect(modes == [.standard])
        #expect(result.stl == model.stl)
    }

    @Test func recoveryStartsFreshAndUsesMoreSensitiveMatching() async throws {
        let model = try shape()
        var modes = [ScanBuild]()
        let result = try await ScanBuild.run { mode in
            modes.append(mode)
            let checkpoints = URL.temporaryDirectory.appending(path: "checkpoints")
            let config = mode.configuration(checkpoints: checkpoints)
            if mode == .standard {
                #expect(config.checkpointDirectory == checkpoints)
                throw Problem.processing
            }
            #expect(config.checkpointDirectory == nil)
            #expect(config.featureSensitivity == .high)
            return model
        }
        #expect(modes == [.standard, .sensitive])
        #expect(result.stl == model.stl)
    }

    @Test func neverLoopsAndReportsTheFinalFailure() async {
        for initial in [Problem.empty, .invalidShape, .processing] {
            var modes = [ScanBuild]()
            do {
                _ = try await ScanBuild.run { mode in
                    modes.append(mode)
                    throw mode == .standard ? initial : Problem.storage
                }
                Issue.record("Expected a failed build")
            } catch {
                #expect(error as? Problem == .storage)
                #expect(modes == [.standard, .sensitive])
            }
        }
    }

    @Test func cancellationAndFileFailuresDoNotReprocessThePhotos() async {
        let failures: [(Error, Problem)] = [
            (CancellationError(), .interrupted),
            (CocoaError(.fileWriteOutOfSpace), .storage),
            (PhotogrammetrySession.Error.insufficientStorage(requiredBytes: 500), .storage),
            (PhotogrammetrySession.Error.invalidImages(.temporaryDirectory), .images),
            (PhotogrammetrySession.Error.invalidOutput(.temporaryDirectory), .output),
            (Problem.tooLarge, .tooLarge),
        ]
        for (cause, expected) in failures {
            var modes = [ScanBuild]()
            do {
                _ = try await ScanBuild.run { mode in
                    modes.append(mode)
                    throw Problem.classify(cause, during: .processing)
                }
                Issue.record("Expected a failed build")
            } catch {
                #expect(error as? Problem == expected)
                #expect(modes == [.standard])
            }
        }
    }
}
