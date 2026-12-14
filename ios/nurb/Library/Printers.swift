import Foundation

struct Printers: Decodable {
    let printers: [Printer]

    struct Printer: Decodable, Identifiable {
        let id: String
        let name: String
        let status: Status?
    }

    struct Status: Decodable {
        let state: String
        let percent: Int?
        let minutesLeft: Int?

        var words: String {
            switch state {
            case "printing", "paused":
                var parts = [state == "printing" ? "Printing" : "Paused"]
                if let percent { parts.append("\(percent)%") }
                if let minutesLeft { parts.append("\(minutesLeft) min left") }
                return parts.joined(separator: " · ")
            case "finished": return "Finished"
            case "failed": return "Stopped"
            case "idle": return "Idle"
            default: return "Not reachable"
            }
        }
    }
}
