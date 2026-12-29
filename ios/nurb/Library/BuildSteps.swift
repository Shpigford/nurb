import Foundation

/// The steps of putting a part together, as the computer gives them in `steps.get`. All of it is kept on this phone, so
/// somebody can go on at the bench with no signal.
struct BuildSteps: Codable, Equatable, Sendable {
    let title: String
    /// How many steps have a number.
    let of: Int
    let steps: [BuildStep]
    var place: StepPlace?

    /// Every picture, by the name to read it with.
    var pictures: [String] { steps.flatMap(\.shots).flatMap { [$0.light, $0.dark] } }

    /// Where a place is here. A step that is gone is the start, and the last page is the last one whatever it is called.
    func index(of place: StepPlace?) -> Int {
        guard let place else { return 0 }
        return steps.firstIndex { $0.id == place.step } ?? (place.end == "last" ? steps.count - 1 : 0)
    }

    func place(at index: Int) -> StepPlace {
        let step = steps[index]
        return StepPlace(
            step: step.id, n: step.n, of: of, end: index == 0 ? "first" : index == steps.count - 1 ? "last" : nil,
            computer: step.way == .here ? nil : true)
    }
}

struct BuildStep: Codable, Equatable, Identifiable, Sendable {
    struct Shot: Codable, Equatable, Sendable {
        let light, dark: String
        let label: String?
    }
    struct Thing: Codable, Equatable, Sendable {
        let count: Int
        let name: String
        let picture: Shot?
    }
    struct Group: Codable, Equatable, Sendable {
        let title, say: String
        let picture: Shot?
        let things: [Thing]?
    }
    /// Another picture in place of the step's own, with its own words.
    struct Aside: Codable, Equatable, Sendable {
        let title, say: String
        let picture: Shot
    }
    struct Note: Codable, Equatable, Sendable { let title, say: String }

    /// Where it is done. A word this phone doesn't know is for the computer.
    enum Way { case here, code, computer }

    let id: String
    let `where`: String
    let title, say: String
    /// The number people read. The first pages and the last one have none.
    let n: Int?
    let use: String?
    let joints: Int?
    let pictures: [Shot]?
    let takes: [Thing]?
    let groups: [Group]?
    let compare: Aside?
    /// What stands here once the code is on the board.
    let done: Aside?
    let notes: [Note]?

    var way: Way { self.where == "here" ? .here : self.where == "code" ? .code : .computer }

    var shots: [Shot] {
        (pictures ?? []) + (groups ?? []).flatMap { [$0.picture].compactMap(\.self) + ($0.things ?? []).compactMap(\.picture) }
            + [compare?.picture, done?.picture].compactMap(\.self)
    }

    /// "4 × M3 screw, 2.5 mm hex key"
    var need: String? {
        let all = (takes ?? []).map { "\($0.count) × \($0.name)" } + [use].compactMap(\.self)
        guard !all.isEmpty else { return nil }
        let line = all.joined(separator: ", ")
        return line.prefix(1).lowercased() + line.dropFirst()
    }

    /// The button that goes on.
    var next: String {
        switch joints {
        case nil: "Next"
        case 1?: "It's good"
        case 2?: "Both are good"
        case let many?: "All \(many) are good"
        }
    }
}

/// Where somebody is in the steps, on this phone or at the computer.
struct StepPlace: Codable, Hashable, Sendable {
    let step: String
    var n: Int?
    var of: Int?
    var end: String?
    /// It is done at the computer, which then shows it.
    var computer: Bool?
    /// The code went on the board while they were at that step.
    var coded: Bool?
    /// When, by the computer's clock. Nil until it has said so.
    var moved: Int?

    /// In the middle of it, so there is something to go on with.
    var begun: Bool { end == nil }
}
