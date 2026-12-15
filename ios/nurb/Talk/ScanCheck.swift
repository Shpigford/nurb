import Foundation
import simd

/// Keep the original spans for checking the estimate. A measurement takes priority
/// for that dimension without stretching the rest of the object.
struct ScanCheck: Codable, Equatable, Sendable {
    static let labels = ["Width", "Depth", "Height"]
    let scannedMM: SIMD3<Float>
    var possibleGaps: Bool?
    let measuredMM: [Float?]
    let photoMM: SIMD3<Float>?

    init?(size: SIMD3<Float>, inputs: [String], photoMM: SIMD3<Float>? = nil) {
        guard inputs.count == 3 else { return nil }
        var values = [Float?](repeating: nil, count: 3)
        for i in inputs.indices {
            let text = inputs[i].trimmingCharacters(in: .whitespacesAndNewlines)
            if text.isEmpty { continue }
            guard let value = Float(text.replacingOccurrences(of: ",", with: ".")),
                value.isFinite, (0.5...2).contains(value / (photoMM ?? size)[i]) else { return nil }
            values[i] = value
        }
        scannedMM = size
        measuredMM = values
        self.photoMM = photoMM
    }

    /// Only physical measurements change the geometry. A photo fit is still an estimate.
    var exportSize: SIMD3<Float> {
        SIMD3((0..<3).map { measuredMM[$0] ?? scannedMM[$0] })
    }

    var scale: SIMD3<Float> { exportSize / scannedMM }

    /// The conversation carries the preferred dimensions even on computers without file support.
    var report: String? {
        let warning = possibleGaps == true ? "The scan may be missing surfaces. Check openings against the object before relying on them." : nil
        let lines = [dimensions, warning].compactMap { $0 }
        return lines.isEmpty ? nil : lines.joined(separator: "\n")
    }

    private var dimensions: String? {
        guard photoMM != nil || measuredMM.contains(where: { $0 != nil }) else { return nil }
        return (0..<3).map { i in
            let label = Self.labels[i]
            if let value = measuredMM[i] { return "\(label) \(value) mm (measured)" }
            let estimate = String(format: "%.2f", (photoMM ?? scannedMM)[i])
            return "\(label) \(estimate) mm " + (photoMM == nil ? "(scan estimate)" : "(photo estimate)")
        }.joined(separator: ", ")
    }
}
