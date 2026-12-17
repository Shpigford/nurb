import Foundation
import simd

/// Keep the original spans for checking the estimate. A measurement takes priority
/// for that dimension without stretching the rest of the object.
struct ScanCheck: Codable, Equatable, Sendable {
    static let labels = ["Width", "Depth", "Height"]
    let scannedMM: SIMD3<Float>
    var missingTip: ScanTip.Estimate?
    var possibleGaps: Bool?
    var bodyDiameterMM: Float?
    var bodyPhotoHeightMM: Float?
    var photoSpacingMM: ScanSpacing.Spans?
    let measuredMM: [Float?]
    let photoMM: SIMD3<Float>?
    let photoScale: Float?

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

        // A long reference is less sensitive to rounding. A large correction
        // or conflicting measurements can mean the shape itself is wrong.
        let measured = values.indices.filter { values[$0] != nil }
        if let photoMM, measured.count == 1, let axis = measured.first, let known = values[axis],
            photoMM[axis] == photoMM.max(), abs(known - photoMM[axis]) <= 0.05 * photoMM[axis],
            known != photoMM[axis] {
            photoScale = known / photoMM[axis]
        } else {
            photoScale = nil
        }
    }

    func estimate(_ axis: Int) -> Float {
        if axis == 2, let bodyPhotoHeightMM { return bodyPhotoHeightMM }
        guard let photoMM else { return scannedMM[axis] }
        return measuredMM[axis] == nil ? photoMM[axis] * (photoScale ?? 1) : photoMM[axis]
    }

    /// Only physical measurements change the geometry. A photo fit is still an estimate.
    var exportSize: SIMD3<Float> {
        SIMD3((0..<3).map { measuredMM[$0] ?? scannedMM[$0] })
    }

    var scale: SIMD3<Float> { exportSize / scannedMM }

    var diameterScale: Float? {
        guard let height = bodyPhotoHeightMM, let measured = measuredMM[2],
            measuredMM[0] == nil, measuredMM[1] == nil else { return nil }
        // Small differences can be edge noise. Large differences can mean
        // the photos caught a seam instead of the lip or the base.
        let difference = abs(measured - height)
        guard difference > max(1, 0.01 * height), difference <= 0.05 * height else { return nil }
        return measured / height
    }

    /// The conversation carries the preferred dimensions even on computers without file support.
    var report: String? {
        let warning = possibleGaps == true ? "The scan may be missing surfaces. Check openings against the object before relying on them." : nil
        let note = photoMM == nil ? nil : "Photo estimates describe the box body and may miss protrusions. Only measured dimensions resize the scan."
        let body = bodyDiameterMM.map {
            String(format: "Estimated body diameter is %.1f mm halfway up. Excludes handles and rims. Verify the fit before printing.", $0)
        }
        let calibration = diameterScale == nil ? nil : "The measured height also sets the scale for the diameter estimate. The scan keeps its original width and depth."
        let spacing = photoSpacingMM.map { spans in
            let description: String
            if let grid = spans.grid {
                description = "Dark marks form a \(grid.countLabel) grid. Neighboring centers are about \(grid.pitchLabel) apart, with \(spans.label) between outer centers"
            } else if spans.short != nil {
                description = "Four dark marks form a rectangle about \(spans.label) between corner centers"
            } else {
                description = "Two dark marks are about \(spans.label) apart, center to center"
            }
            let width = spans.markSize.map { " The visible marks are about \($0) across." } ?? ""
            return "\(description) (photo estimate).\(width) Confirm the marks and spacing before using them. The photos do not establish hole diameter or depth."
        }
        let lines = [dimensions, missingTip?.report, note, body, calibration, spacing, photoSpacingMM?.placement?.report, warning].compactMap { $0 }
        return lines.isEmpty ? nil : lines.joined(separator: "\n")
    }

    private var dimensions: String? {
        guard photoMM != nil || bodyPhotoHeightMM != nil || measuredMM.contains(where: { $0 != nil }) else { return nil }
        return (0..<3).map { i in
            let label = Self.labels[i]
            if let value = measuredMM[i] { return "\(label) \(value) mm (measured)" }
            let estimate = String(format: "%.2f", self.estimate(i))
            if photoScale != nil { return "\(label) \(estimate) mm (scaled photo estimate)" }
            let photo = photoMM != nil || (i == 2 && bodyPhotoHeightMM != nil)
            return "\(label) \(estimate) mm " + (photo ? "(photo estimate)" : "(scan estimate)")
        }.joined(separator: ", ")
    }
}
