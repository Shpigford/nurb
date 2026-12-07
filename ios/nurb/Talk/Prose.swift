import Foundation

/// An agent's words, cut into what SwiftUI can set. Agents write Markdown, and `Text` reads
/// only what is inside a line.
enum Prose: Equatable {
    case paragraph(String)
    case heading(String)
    /// A list item with its mark, a dot or a number.
    case item(String, String)
    case code(String)

    static func read(_ text: String) -> [Prose] {
        var blocks: [Prose] = []
        var open: [String] = []
        var code: [String]?
        func close() {
            if !open.isEmpty { blocks.append(.paragraph(open.joined(separator: " "))) }
            open = []
        }
        for raw in text.components(separatedBy: "\n") {
            let line = raw.trimmingCharacters(in: .whitespaces)
            if line.hasPrefix("```") {
                if let lines = code { blocks.append(.code(lines.joined(separator: "\n"))) } else { close() }
                code = code == nil ? [] : nil
            } else if code != nil {
                code?.append(raw)
            } else if line.isEmpty || (line.count >= 3 && line.allSatisfy { "-*_".contains($0) }) {
                close()
            } else if let heading = line.firstMatch(of: /^#{1,6}\s+(.+)$/) {
                close()
                blocks.append(.heading(String(heading.1)))
            } else if let item = line.firstMatch(of: /^(?:[-*+]|(\d+[.)]))\s+(.+)$/) {
                close()
                blocks.append(.item(item.1.map(String.init) ?? "•", String(item.2)))
            } else if line.hasPrefix("|") {
                // A table has no room here. Its rows read as lines, without the rule under the head.
                close()
                let cells = line.split(separator: "|").map { $0.trimmingCharacters(in: .whitespaces) }
                if !cells.allSatisfy({ $0.allSatisfy { "-: ".contains($0) } }) {
                    blocks.append(.paragraph(cells.filter { !$0.isEmpty }.joined(separator: ", ")))
                }
            } else if raw.first?.isWhitespace == true, open.isEmpty, case .item(let mark, let words)? = blocks.last {
                // An item that runs on to the next line.
                blocks[blocks.count - 1] = .item(mark, words + " " + line)
            } else {
                open.append(line)
            }
        }
        // Words still arriving can end inside a block.
        if let lines = code, !lines.isEmpty { blocks.append(.code(lines.joined(separator: "\n"))) }
        close()
        return blocks
    }

    static func inline(_ text: String) -> AttributedString {
        let options = AttributedString.MarkdownParsingOptions(interpretedSyntax: .inlineOnlyPreservingWhitespace)
        return (try? AttributedString(markdown: text, options: options)) ?? AttributedString(text)
    }
}
