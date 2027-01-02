import Foundation

/// A part as the computer describes it in `library.list`.
struct Part: Codable, Identifiable, Hashable, Sendable {
    struct Project: Codable, Hashable, Sendable {
        let id: String
        let name: String
        /// Whether the person named this project, or it only holds this part.
        let folder: Bool
    }

    enum State: String, Codable, Sendable { case draft, unbuilt, building, built, failed }
    enum Verdict: String, Codable, Sendable { case none, pass, warn, fail }

    let id: String
    let name: String
    let slug: String
    let project: Project
    /// The slug of the assembly this part is inside.
    let assembly: String?
    let state: State
    let verdict: Verdict
    let checks: Int
    let sizeMm: [Double]?
    let builtAt: String?
    let revision: Int?
    /// Blob names. A name never means different bytes later.
    let glb: String?
    let picture: String?
    let pictureDark: String?
    /// The part's public page, when it has one.
    let link: Link?
    /// Some of it is cut, ordered or bought instead of printed. Nil from an older computer.
    var mixed: Bool?
    /// It has something to put together, so it has steps. Nil from an older computer.
    var assembles: Bool?
    /// The computer has its steps for the shape on screen. False while a size isn't saved there, nil from an older computer.
    var steps: Bool?
    /// Where somebody is who is building it.
    var place: StepPlace?
    /// "Needs 2 pins and 2 locking keys": what a part of a system can't be used without, in the computer's words.
    /// Nil when there is nothing, and from an older computer.
    var needs: String?

    struct Link: Codable, Hashable, Sendable {
        let url: String
        /// False once the part was built again since.
        let current: Bool
    }

    /// "94 × 100.6 × 42 mm"
    var size: String? {
        guard let sizeMm, sizeMm.count == 3 else { return nil }
        return sizeMm.map { $0.formatted(.number.precision(.fractionLength(0...1)).grouping(.never)) }
            .joined(separator: " × ") + " mm"
    }

    var built: Date? { builtAt.flatMap { Self.time($0) } }

    /// The engine writes Python's ISO form, which carries microseconds only when there are some.
    private static func time(_ text: String) -> Date? {
        (try? Date(text, strategy: .iso8601.year().month().day().time(includingFractionalSeconds: true).timeZone(separator: .colon)))
            ?? (try? Date(text, strategy: .iso8601.year().month().day().time(includingFractionalSeconds: false).timeZone(separator: .colon)))
    }

    private var ready: String { mixed == true ? "Ready to make" : "Ready to print" }

    /// The line at the top of the part's panel.
    var headline: String {
        switch state {
        case .draft: "Not made yet"
        case .unbuilt: "Not built yet"
        case .building: "Building"
        case .failed: glb == nil ? "The build did not work" : "The last change did not build"
        case .built:
            // A warning is the agent's to act on. An older computer still sends one, and it reads as ready.
            verdict == .fail ? "Needs a fix" : ready
        }
    }

    /// The line under its name on a card, or nil when the size says enough.
    var note: String? {
        switch state {
        case .draft, .unbuilt, .building: headline
        case .failed: "Did not build"
        case .built:
            verdict == .fail ? "Needs a fix" : size == nil ? ready : nil
        }
    }
}

/// One thing to fix before printing, in `part.get`. An older computer also sends warnings, which the phone leaves out.
struct Finding: Codable, Hashable, Sendable {
    let severity: String
    let label: String?
    let message: String
}

/// A screw, insert, nut, magnet, weight, bumper or zip tie the part needs, or a piece that is
/// cut, ordered or bought instead of printed. Named and counted by the engine.
struct HardwareRow: Codable, Hashable, Sendable {
    let kind: String
    let name: String
    let count: Int
    /// What to do while printing, like where to pause for an embedded magnet, or what a piece
    /// is cut from and its size.
    let note: String?

    /// How a person gets it, in the order they do it and the computer's words.
    enum Way: String, CaseIterable { case cut = "Cut", order = "Order", buy = "Buy", other = "Other pieces" }
    var way: Way {
        switch kind {
        case "sheet": .cut
        case "ordered": .order
        case "loose": .other
        default: .buy
        }
    }
    /// A piece of the design that is not printed, and not hardware for a print.
    var made: Bool { ["sheet", "ordered", "bought", "loose"].contains(kind) }
}

/// One thing to do next with a part, picked by the computer from its build.
struct NextStep: Codable, Hashable, Identifiable, Sendable {
    let id: String
    let label: String
    /// What it says in the conversation. Nil for something this phone does itself.
    let say: String?
}

struct PartDetail: Codable, Sendable {
    let findings: [Finding]
    /// Nil from a computer older than the hardware list.
    let hardware: [HardwareRow]?
    /// What the part asks of the slicer, like vase mode, one line each. Nil from an older computer.
    let printSettings: [String]?
    /// Nil from an older computer.
    let nextSteps: [NextStep]?
    /// The slicer this part opens in on the computer. Nil when there is none.
    let slicer: String?

    /// Some of it is cut, ordered or bought.
    var mixed: Bool { hardware?.contains(where: \.made) == true }
    /// Nothing in it is printed, so there is no print file. The computer offers the file first
    /// whenever there is one, unless something has to be fixed.
    var unprinted: Bool { mixed && nextSteps?.contains { $0.id == "print_file" || $0.id == "fix" } == false }
}

/// The whole library, and what the first screen shows of it.
struct Library: Codable, Equatable, Sendable {
    var parts: [Part] = []
    /// What the card of each project shows. Nil from an older computer, and then it shows the newest part.
    var projects: [Face]?

    struct Face: Codable, Equatable, Sendable {
        let id: String
        /// The parts on its card, one to four, the main thing first.
        let main: [String]
        let system: System?
        /// Whether a part can be started in it from here. Nil from a computer that can't do that yet.
        var new: New?

        enum New: String, Codable, Sendable {
            case yes
            /// Somebody else's code, and nobody said yes to it on the computer.
            case trust

            /// A word this app doesn't know is no yes.
            init(from decoder: Decoder) throws {
                self = .init(rawValue: try decoder.singleValueContainer().decode(String.self)) ?? .trust
            }
        }

        struct System: Codable, Equatable, Sendable {
            /// The parts that count, without the test print.
            let members: [String]
            /// All of it in place. Nil while nothing in it is built.
            let picture: String?
            let pictureDark: String?
        }
    }

    func face(of project: String) -> Face? { projects?.first { $0.id == project } }

    /// The parts on a project's card.
    func main(of project: String) -> [Part] {
        let named = face(of: project)?.main.compactMap(part) ?? []
        return named.isEmpty ? Array(parts(in: project).prefix(1)) : named
    }

    /// How many parts a project has: the ones its page lists, or the members of a system.
    func count(of project: String) -> Int { face(of: project)?.system?.members.count ?? parts(in: project).count }

    /// Whether the library and the project's page list it. A piece is reached through what it is in, unless it is a part
    /// of its system by itself and only shown together with others.
    private func listed(_ part: Part) -> Bool {
        part.assembly == nil || face(of: part.project.id)?.system?.members.contains(part.id) == true
    }

    enum Card: Identifiable, Hashable {
        case part(Part)
        case project(Part.Project, [Part])

        var id: String {
            switch self {
            case .part(let part): part.id
            case .project(let project, _): project.id
            }
        }
        fileprivate var order: Order {
            switch self {
            case .part(let part): Order(part)
            case .project(let project, let parts):
                Order(draft: false, built: parts.compactMap(\.builtAt).max() ?? "", name: project.name)
            }
        }
    }

    /// Drafts first, then the newest build, the way the desktop sorts.
    fileprivate struct Order: Comparable {
        let draft: Bool
        let built: String
        let name: String

        init(draft: Bool, built: String, name: String) {
            (self.draft, self.built, self.name) = (draft, built, name)
        }
        init(_ part: Part) {
            self.init(draft: part.state == .draft, built: part.builtAt ?? "", name: part.name)
        }
        static func < (a: Self, b: Self) -> Bool {
            if a.draft != b.draft { return a.draft }
            if a.built != b.built { return a.built > b.built }
            return a.name.localizedStandardCompare(b.name) == .orderedAscending
        }
    }

    /// The first screen: loose parts, and one card for each project. A part inside an
    /// assembly is reached through the assembly.
    var cards: [Card] {
        let shown = parts.filter(listed)
        let loose = shown.filter { !$0.project.folder }.map(Card.part)
        let projects = Dictionary(grouping: shown.filter(\.project.folder), by: \.project.id).values
            .map { Card.project($0[0].project, sorted($0)) }
        return (loose + projects).sorted { $0.order < $1.order }
    }

    func parts(in project: String) -> [Part] {
        sorted(parts.filter { $0.project.id == project && listed($0) })
    }

    func pieces(of part: Part) -> [Part] {
        sorted(parts.filter { $0.project.id == part.project.id && $0.assembly == part.slug })
    }

    /// The part whose conversation this one is in: its assembly's for a piece.
    func talker(of part: Part) -> String { whole(of: part)?.id ?? part.id }

    /// The conversation about a part, about one that was only just asked for, or by the project's id about all
    /// of it. With an older computer all of a project share one.
    func talk(in project: String, about part: String?, begun: Bool) -> Talk {
        guard let part, face(of: project)?.new != nil else { return Talk(chat: project) }
        // The empty part that a system's first message started goes away with its name, and what was said is the project's own then.
        return Talk(chat: project, part: self.part(part).map(talker) ?? (begun ? part : project))
    }

    /// What a piece belongs to.
    func whole(of part: Part) -> Part? {
        part.assembly.flatMap { slug in parts.first { $0.project.id == part.project.id && $0.slug == slug } }
    }

    func part(_ id: String) -> Part? { parts.first { $0.id == id } }

    private func sorted(_ parts: [Part]) -> [Part] { parts.sorted { Order($0) < Order($1) } }
}
