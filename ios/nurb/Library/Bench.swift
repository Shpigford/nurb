import CryptoKit
import Foundation
import SwiftUI

/// What somebody is building right now: the steps with all their pictures, kept until it is done, and where they are.
/// Whoever moved last is right, this phone or the computer. Without a signal this phone keeps its place and tells the
/// computer later how long ago that was.
@MainActor @Observable
final class Bench {
    struct Job: Codable, Equatable, Identifiable {
        let part: String
        var steps: BuildSteps?
        /// Every picture is here.
        var whole = false
        /// The shape these steps are for.
        var shape: String?
        var place: StepPlace?
        /// When this phone went there, while the computer doesn't know yet.
        var untold: Date?

        var id: String { part }
        var index: Int { steps?.index(of: place) ?? 0 }
    }

    /// The parts somebody is building, the one touched last first.
    private(set) var jobs: [Job] = []
    /// The part whose steps are on the screen.
    var shown: String? { didSet { if shown == nil { tidy() } } }
    /// Why the steps didn't come, for the part on the screen.
    private(set) var trouble: String?

    private let folder: URL
    private var connection: Connection?
    private var reading: Set<String> = []
    private var telling: Set<String> = []

    init(folder: URL = .applicationSupportDirectory.appending(path: "building")) {
        self.folder = folder
    }

    func job(_ part: String) -> Job? { jobs.first { $0.part == part } }

    // MARK: On this phone

    private var list: URL { folder.appending(path: "jobs.json") }
    private static let options: Data.WritingOptions = [.atomic, .completeFileProtectionUntilFirstUserAuthentication]

    /// Unlike the pictures of the library, nothing here is dropped to make room.
    func load() {
        guard jobs.isEmpty, let data = try? Data(contentsOf: list) else { return }
        jobs = (try? JSONDecoder().decode([Job].self, from: data)) ?? []
    }

    private func keep() {
        try? FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true, attributes: [.protectionKey: FileProtectionType.completeUntilFirstUserAuthentication])
        var values = URLResourceValues()
        values.isExcludedFromBackup = true
        var folder = folder
        try? folder.setResourceValues(values)
        try? JSONEncoder().encode(jobs).write(to: list, options: Self.options)
    }

    private func home(_ part: String) -> URL { folder.appending(path: Self.plain(part)) }
    private func file(_ name: String, of part: String) -> URL { home(part).appending(path: Self.plain(name)) }
    /// A name from the computer never says where a file goes.
    private static func plain(_ name: String) -> String { SHA256.hash(data: Data(name.utf8)).map { String(format: "%02x", $0) }.joined() }

    func picture(_ name: String, of part: String) async -> Data? {
        let file = file(name, of: part)
        if let kept = await Task.detached(operation: { try? Data(contentsOf: file) }).value { return kept }
        guard let connection, let data = try? await connection.blob(name) else { return nil }
        return data
    }

    private func change(_ part: String, _ how: (inout Job) -> Void) {
        guard let at = jobs.firstIndex(where: { $0.part == part }) else { return }
        how(&jobs[at])
        keep()
    }

    private func drop(_ part: String) {
        jobs.removeAll { $0.part == part }
        try? FileManager.default.removeItem(at: home(part))
        keep()
    }

    /// Done, or never begun, and nobody looks at it: its pictures go.
    private func tidy() {
        for job in jobs where job.part != shown && job.untold == nil && job.place?.begun != true { drop(job.part) }
    }

    func forget() {
        jobs = []
        shown = nil
        try? FileManager.default.removeItem(at: folder)
    }

    // MARK: With the computer

    /// The computer is in reach, or its library changed.
    func met(_ connection: Connection?, _ library: Library?, fresh: Bool = false) {
        self.connection = connection
        guard connection != nil, let library else { return }
        for part in library.parts {
            guard let place = part.place, place.begun, job(part.id) == nil else { continue }
            jobs.append(Job(part: part.id, place: place))
        }
        for job in jobs {
            guard let part = library.part(job.part) else {
                drop(job.part)
                continue
            }
            if job.untold != nil { tell(job.part) } else if fresh { ask(job.part) }
            if job.steps == nil || !job.whole || job.shape != part.glb { read(part) }
        }
    }

    func lost() { connection = nil }

    /// Somebody moved, there or here.
    func heard(_ part: String, _ place: StepPlace) {
        guard let job = job(part) else {
            guard place.begun else { return }
            jobs.append(Job(part: part, place: place))
            return keep()
        }
        guard job.untold == nil, (place.moved ?? 0) > (job.place?.moved ?? 0) else { return }
        change(part) { $0.place = place }
        tidy()
    }

    /// Parts whose steps were opened with nobody in the middle of them, so they begin at the front, also when they were done before.
    private var anew: Set<String> = []

    /// Opens the steps of a part, where somebody is.
    func open(_ part: Part) {
        trouble = nil
        if (job(part.id)?.place ?? part.place)?.begun != true { anew.insert(part.id) }
        if job(part.id) == nil { jobs.append(Job(part: part.id, place: part.place)) }
        shown = part.id
        read(part)
    }

    func go(_ part: String, to index: Int) {
        guard let steps = job(part)?.steps, steps.steps.indices.contains(index) else { return }
        change(part) {
            var place = steps.place(at: index)
            // Nothing the computer said before this counts any more.
            place.moved = $0.place?.moved
            ($0.place, $0.untold) = (place, .now)
        }
        if let at = jobs.firstIndex(where: { $0.part == part }), at > 0 { jobs.insert(jobs.remove(at: at), at: 0) }
        tell(part)
    }

    private struct Went: Encodable {
        let part, step: String
        let n, of: Int?
        let end: String?
        let computer: Bool?
        /// In milliseconds.
        let ago: Int
    }
    private struct Answer: Decodable { let place: StepPlace? }

    /// One at a time, and the last place there is by then.
    private func tell(_ part: String) {
        guard !telling.contains(part), connection != nil else { return }
        telling.insert(part)
        Task {
            defer { telling.remove(part) }
            while let connection, let job = job(part), let place = job.place, let since = job.untold {
                let went = Went(part: part, step: place.step, n: place.n, of: place.of, end: place.end, computer: place.computer, ago: max(0, Int(-since.timeIntervalSinceNow * 1000)))
                guard let answer = try? await connection.ask("steps.place", went, as: Answer.self) else { return }
                guard self.job(part)?.untold == since else { continue }
                // Somebody at the computer may have moved since, and then that is the place.
                change(part) { ($0.place, $0.untold) = (answer.place ?? place, nil) }
            }
            tidy()
        }
    }

    private func ask(_ part: String) {
        guard let connection else { return }
        Task {
            guard let answer = try? await connection.ask("steps.place", ["part": part], as: Answer.self), let place = answer.place else { return }
            heard(part, place)
        }
    }

    /// Reads the steps, and then every picture they have that isn't here yet.
    private func read(_ part: Part) {
        guard let connection, !reading.contains(part.id) else { return }
        reading.insert(part.id)
        Task {
            defer { reading.remove(part.id) }
            do {
                let steps: BuildSteps = try await connection.ask("steps.get", ["part": part.id])
                guard job(part.id) != nil else { return }
                trouble = nil
                change(part.id) {
                    if $0.steps?.steps != steps.steps { $0.whole = false }
                    ($0.steps, $0.shape) = (steps, part.glb)
                }
                if let place = steps.place { heard(part.id, place) }
                if anew.remove(part.id) != nil, job(part.id)?.place?.begun != true { go(part.id, to: 0) }
                try await fetch(steps.pictures, of: part.id, connection)
                change(part.id) { if $0.steps?.steps == steps.steps { $0.whole = true } }
                sweep(part.id, steps.pictures)
            } catch let refusal as Connection.Refusal {
                if shown == part.id, job(part.id)?.steps == nil { trouble = refusal.message }
            } catch {
                // The connection went. The next one starts here again.
            }
        }
    }

    private func fetch(_ names: [String], of part: String, _ connection: Connection) async throws {
        try? FileManager.default.createDirectory(at: home(part), withIntermediateDirectories: true, attributes: [.protectionKey: FileProtectionType.completeUntilFirstUserAuthentication])
        // The ones somebody needs next come first.
        let at = job(part)?.index ?? 0
        let soon = job(part)?.steps?.steps.dropFirst(at).prefix(3).flatMap(\.shots).flatMap { [$0.light, $0.dark] } ?? []
        let missing = (soon + names.filter { !soon.contains($0) }).filter { !FileManager.default.fileExists(atPath: file($0, of: part).path) }
        try await withThrowingTaskGroup(of: Void.self) { all in
            for (n, name) in missing.enumerated() {
                if n >= 4 { try await all.next() }
                let file = file(name, of: part)
                all.addTask { try await connection.blob(name).write(to: file, options: Self.options) }
            }
            try await all.waitForAll()
        }
    }

    /// Pictures of steps that are gone.
    private func sweep(_ part: String, _ names: [String]) {
        let mine = Set(names.map(Self.plain))
        for file in (try? FileManager.default.contentsOfDirectory(at: home(part), includingPropertiesForKeys: nil)) ?? [] where !mine.contains(file.lastPathComponent) {
            try? FileManager.default.removeItem(at: file)
        }
    }

    func tryAgain(_ part: Part) {
        trouble = nil
        read(part)
    }
}
