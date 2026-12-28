import Foundation

/// Something the person built with nurb that is on their Wi-Fi, like an alarm for a freezer,
/// and every sentence it can send. A board sends only a number and which list it is from.
struct Thing: Codable, Equatable, Sendable, Identifiable {
    let thing: String
    /// Names this list of sentences. Another one whenever a sentence or the name changes.
    let list: String
    /// How it stands alone, like "Freezer alarm".
    let name: String
    /// How it stands inside a sentence: "the freezer alarm", or "Basil".
    let called: String
    /// In the order of the numbers a board sends, from 1.
    let says: [String]

    var id: String { list }

    /// As it is shown, and kept. Nil when a phone couldn't show all of it, because a yes counts
    /// for what was shown. The words can come from a project somebody else made.
    var checked: Thing? {
        let tidy = { (text: String, most: Int) in
            let line = text.split(whereSeparator: \.isWhitespace).joined(separator: " ")
            return line.count > most ? line.prefix(most - 1) + "…" : line
        }
        let name = tidy(name, 40), called = tidy(called, 40), says = says.map { tidy($0, 120) }
        guard Things.isID(thing), Things.isID(list), !name.isEmpty, 1...20 ~= says.count, !says.contains("") else { return nil }
        return Thing(thing: thing, list: list, name: name, called: called.isEmpty ? name : called, says: says)
    }

    /// `called` without the word before it, or nil for a name, which has none.
    private var bare: String? {
        for word in ["the ", "your "] where called.lowercased().hasPrefix(word) { return String(called.dropFirst(word.count)) }
        return nil
    }

    /// Of two words the last one says what it is, so a freezer alarm is an alarm. A longer
    /// name can end in anything, like the plant on the windowsill, and stays whole.
    private var kind: String? {
        guard let bare else { return nil }
        let words = bare.split(separator: " ")
        return words.count == 2 ? String(words[1]) : bare
    }

    /// Shorter, once the whole name was read: "the alarm".
    var short: String { kind.map { "the \($0)" } ?? called }
    /// The same to its owner: "Your alarm".
    var yours: String { kind.map { "Your \($0)" } ?? called }
    /// "The alarm itself", and only the name of one that has a name.
    var itself: String { bare == nil ? called : "\(short) itself" }
}

/// A yes the person gave on this phone. It ends with `stop`, which nobody else has, so that
/// works when the computer is gone.
struct ThingYes: Codable, Equatable, Sendable {
    let thing, room, stop: String
    /// What the person said yes to, the newest list first. The board may still have the
    /// program from before, which sends numbers off an older one.
    var lists: [Thing]
    /// What the relay was last told Apple calls this phone, and when.
    var token: String
    var told: Date
    /// Over, or never begun: no sentence is shown for it, and the relay has still to hear so.
    var ended: Bool

    var now: Thing { lists[0] }
}

/// A message that reached this phone.
struct ThingMessage: Codable, Equatable, Sendable, Identifiable {
    enum Kind: String, Codable, Sendable {
        case says = "thing_says", quiet = "thing_quiet", back = "thing_back", test = "thing_test"
    }

    let thing: String
    let kind: Kind
    let list: String?
    let say: Int?
    /// When it was said, or for silence when the thing was last heard from.
    let at: Date
    /// When it got here.
    var came: Date
    /// As it was shown. Nil when this phone had no words for it.
    var text: String?

    /// The same message twice has the same name, and Apple can bring one twice.
    var id: String { "\(Int(at.timeIntervalSince1970))-\(kind.rawValue)-\(list ?? "")-\(say ?? 0)" }
    /// What a person calls the time of it.
    var when: Date { kind == .quiet ? came : at }

    /// Nil for an alert about anything else, and for one that makes no sense.
    init?(_ info: [AnyHashable: Any], came: Date = .now) {
        guard let kind = (info["kind"] as? String).flatMap(Kind.init), let thing = info["thing"] as? String, Things.isID(thing),
            let at = info["at"] as? Int
        else { return nil }
        let list = info["list"] as? String, say = info["say"] as? Int
        if kind == .says { guard let list, Things.isID(list), say != nil else { return nil } }
        self.thing = thing
        self.kind = kind
        self.list = kind == .says ? list : nil
        self.say = kind == .says ? say : nil
        self.at = Date(timeIntervalSince1970: TimeInterval(at))
        self.came = came
    }

    /// The words for it, or nil when the person never said yes to them. A wrong sentence would
    /// be worse than none.
    func words(_ yes: ThingYes, calendar: Calendar = .current, locale: Locale = .current) -> String? {
        let thing = yes.now
        switch kind {
        case .says:
            guard let says = yes.lists.first(where: { $0.list == list })?.says, let say, says.indices.contains(say - 1) else { return nil }
            return says[say - 1]
        case .quiet: return "\(thing.yours) hasn’t said anything since \(Self.since(at, now: came, calendar, locale)). Does it have power and Wi-Fi?"
        case .back: return "\(thing.yours) is back, and can send you messages again."
        case .test: return "This is a test. Messages from \(thing.short) reach this \(Things.device)."
        }
    }

    /// "3 o’clock", when it was about that. The relay knows it to within 5 minutes.
    static func since(_ at: Date, now: Date, _ calendar: Calendar = .current, _ locale: Locale = .current) -> String {
        let minute = calendar.component(.minute, from: at)
        let hour = calendar.date(byAdding: .minute, value: minute < 30 ? -minute : 60 - minute, to: at) ?? at
        if minute <= 5 || minute >= 55, now.timeIntervalSince(at) < 11 * 3600 {
            let hours = calendar.component(.hour, from: hour)
            return "\((hours + 11) % 12 + 1)\u{a0}o’clock"
        }
        var style = Date.FormatStyle(date: .omitted, time: .shortened, locale: locale, calendar: calendar, timeZone: calendar.timeZone)
        let time = at.formatted(style)
        if calendar.isDate(at, inSameDayAs: now) { return time }
        if let before = calendar.date(byAdding: .day, value: -1, to: now), calendar.isDate(at, inSameDayAs: before) { return "yesterday at \(time)" }
        style = Date.FormatStyle(locale: locale, calendar: calendar, timeZone: calendar.timeZone)
        return "\(at.formatted(now.timeIntervalSince(at) < 6 * 86400 ? style.weekday(.wide) : style.month().day())) at \(time)"
    }
}

/// What the app and the part of it that iOS runs for each alert both reach: the yeses, which
/// only the app writes, and the latest messages, one file each so the two never collide.
struct Things: Sendable {
    static let kept = 10
    static let device = ProcessInfo.processInfo.isiPad ? "iPad" : "iPhone"

    /// Nil in a build with no shared folder, which can't put a sentence into an alert.
    static let shared: Things? = Inbox.group.map { Things(folder: $0.appending(path: "Things", directoryHint: .isDirectory)) }

    let folder: URL

    static func isID(_ text: String) -> Bool { text.count == 32 && text.allSatisfy { "0123456789abcdef".contains($0) } }

    private var list: URL { folder.appending(path: "yeses.json") }
    private func said(_ thing: String) -> URL { folder.appending(path: "said-\(thing)", directoryHint: .isDirectory) }

    func yeses() -> [ThingYes] {
        (try? Data(contentsOf: list)).flatMap { try? JSONDecoder().decode([ThingYes].self, from: $0) } ?? []
    }

    func keep(_ yeses: [ThingYes]) throws {
        try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
        // The relay's side of a yes doesn't move to another phone, so a backup has no use for it.
        var place = folder, values = URLResourceValues()
        values.isExcludedFromBackup = true
        try? place.setResourceValues(values)
        try JSONEncoder().encode(yeses).write(to: list, options: [.atomic, .completeFileProtectionUntilFirstUserAuthentication])
    }

    /// Keeps a message, and gives the name and the words to show for it. Nil when this phone
    /// has none, and then the relay's own plain words stay.
    @discardableResult func took(_ info: [AnyHashable: Any], came: Date = .now) -> (name: String, words: String)? {
        guard var message = ThingMessage(info, came: came), let yes = yeses().first(where: { $0.thing == message.thing && !$0.ended }) else { return nil }
        message.text = message.words(yes)
        let folder = said(message.thing), file = folder.appending(path: message.id)
        try? FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
        if !FileManager.default.fileExists(atPath: file.path) {
            try? JSONEncoder().encode(message).write(to: file, options: [.atomic, .completeFileProtectionUntilFirstUserAuthentication])
            for old in messages(of: message.thing).dropFirst(Self.kept) { try? FileManager.default.removeItem(at: folder.appending(path: old.id)) }
        }
        return message.text.map { (yes.now.name, $0) }
    }

    /// The latest first.
    func messages(of thing: String) -> [ThingMessage] {
        let files = (try? FileManager.default.contentsOfDirectory(at: said(thing), includingPropertiesForKeys: nil)) ?? []
        return files.compactMap { (try? Data(contentsOf: $0)).flatMap { try? JSONDecoder().decode(ThingMessage.self, from: $0) } }
            .sorted { ($0.when, $0.id) > ($1.when, $1.id) }
    }

    func forget(_ thing: String) { try? FileManager.default.removeItem(at: said(thing)) }
}

private extension ProcessInfo {
    /// Not UIDevice, which belongs to the main thread.
    var isiPad: Bool {
        var system = utsname()
        uname(&system)
        let machine = withUnsafeBytes(of: &system.machine) { String(decoding: $0.prefix { $0 != 0 }, as: UTF8.self) }
        return (environment["SIMULATOR_MODEL_IDENTIFIER"] ?? machine).hasPrefix("iPad")
    }
}
