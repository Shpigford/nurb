// Compile alongside the phone's unmodified ScanViews and ScanPhotoBox on macOS.
import Foundation
import simd

// The phone normally gets this helper from Chat.swift.
extension String {
    static func newID() -> String { UUID().uuidString }
}

struct Frame: Decodable {
    let file: String
    let position: SIMD3<Float>
    let rotation: SIMD4<Float>
    let k: [SIMD3<Float>]

    var shot: ScanViews.Shot {
        .init(url: URL(fileURLWithPath: file), position: position, rotation: rotation,
              intrinsics: simd_float3x3(k[0], k[1], k[2]))
    }
}

struct Trial: Decodable {
    let frames: [Frame]
    let size, centre: SIMD3<Float>
    let cylinder: Bool
    let mesh: String?
    let reference: [String]?
}

typealias Box = ScanPhotoBox.Box
typealias Sheet = ScanPhotoBox.Sheet
typealias Camera = ScanPhotoBox.Camera
typealias Point = ScanPhotoBox.Point

// Prefer views with measurable edges while keeping the camera directions spread out.
func ranked(_ shots: [ScanViews.Shot], _ box: Box, cylinder: Bool) -> [ScanViews.Shot] {
    var scores = [Double]()
    let batches = (shots.count + 11) / 12
    for i in 0..<batches {
        let group = Array(shots[(i * shots.count / batches)..<((i + 1) * shots.count / batches)])
        guard let views = ScanViews.make(group), views.views.count == group.count else { fatalError("Unreadable frame") }
        var batch = [Double](repeating: 0, count: group.count)
        let scored: Bool? = ScanPhotoBox.withSheet(views, yaw: 0) { sheet, cameras in
            precondition(views.views.count == cameras.count)
            for (view, camera) in zip(views.views, cameras) {
                let j = group.firstIndex { $0.position == view.translation && $0.rotation == view.rotationXYZW }!
                if cylinder {
                    let d = ScanPhotoBox.diameters(box, camera, sheet)
                    if d.count >= 2 && d.last! - d.first! < 1 { batch[j] = Double(d.count) / 5 }
                } else {
                    let matches = sheet.matches(box, camera, radius: 22)
                    batch[j] = Double(matches.filter { abs($0.offset) < 12 }.count) / 12
                }
            }
            return true
        }
        precondition(scored == true)
        scores += batch
    }
    let axes = shots.map { simd_quatf(vector: $0.rotation).act([0,0,-1]) }
    var available = Array(shots.indices), keep = [Int]()
    while keep.count < 12 {
        func value(_ i: Int) -> Double {
            let distance = keep.map { simd_distance(axes[$0], axes[i]) }.min() ?? 1
            return Double(distance) * (0.2 + scores[i])
        }
        let next = available.max { value($0) < value($1) }!
        keep.append(next)
        available.removeAll { $0 == next }
    }
    return keep.map { shots[$0] }
}

func evaluate(_ trial: Trial) -> [[String: Any]] {
    let shots = trial.frames.map(\.shot)
    precondition(shots.count >= 12 && trial.size.min() > 0)
    let box = Box(centre: Point(trial.centre), half: Point(trial.size / 2))
    return [false, true].map { rank in
        let chosen = rank ? ranked(shots, box, cylinder: trial.cylinder) : shots
        guard let views = ScanViews.make(chosen), views.views.count == 12 else { fatalError("Missing views") }
        let result: [Float]? = ScanPhotoBox.withSheet(views, yaw: 0) { sheet, cameras in
            if trial.cylinder { return ScanPhotoBox.diameter(box, cameras, sheet).map { [$0] } }
            guard let size = ScanPhotoBox.estimate(sheet, cameras: cameras,
                low: trial.centre - trial.size / 2, size: trial.size) else { return nil }
            return [size.x, size.y, size.z]
        }
        let indices = views.views.map { view in
            shots.firstIndex { $0.position == view.translation && $0.rotation == view.rotationXYZW }!
        }
        var response: [String: Any] = ["indices": indices, "estimate": result as Any]
        if let inputs = trial.reference {
            let photo = result.map { SIMD3<Float>($0) }
            let check = ScanCheck(size: trial.size, inputs: inputs, photoMM: photo)!
            response["adjusted"] = (0..<3).map { check.estimate($0) }
        }
        return response
    }
}

while let line = readLine() {
    try autoreleasepool {
        let trial = try JSONDecoder().decode(Trial.self, from: Data(line.utf8))
        let data: Data
        if let path = trial.mesh {
            let stl = try Data(contentsOf: URL(fileURLWithPath: path))
            guard let views = ScanViews.make(trial.frames.map(\.shot)), views.views.count == 12,
                  let model = ScanModel(stl: stl, views: views) else { fatalError("Invalid scan") }
            let section = trial.cylinder ? ScanModel(stl: stl)?.bodyDiameter : nil
            let check = trial.reference.flatMap { ScanCheck(size: model.size, inputs: $0, photoMM: model.photoSize) }
                .map(model.checkingBody)
            data = try JSONSerialization.data(withJSONObject: [
                "tip": model.tip.map {
                    ["face": $0.estimate.face, "extra": $0.estimate.extra] as [String: Any]
                } as Any,
                "height": model.bodyPhotoHeight as Any,
                "adjustedDiameter": check?.bodyDiameterMM as Any,
                "diameterScale": check?.diameterScale as Any,
                "section": section as Any,
                "placement": model.spacing?.spans.placement.map {
                    ["face": $0.face, "offsets": $0.offsets.map { [$0.x, $0.y] }] as [String: Any]
                } as Any,
                "grid": model.spacing?.spans.grid.map {
                    ["columns": $0.columns, "rows": $0.rows, "across": $0.across, "down": $0.down] as [String: Any]
                } as Any,
                "markDiameter": model.spacing?.spans.markDiameter as Any,
                "spacing": model.spacing.map { [$0.spans.long, $0.spans.short].compactMap { $0 } } as Any,
                "diameter": model.bodyDiameter as Any,
                "raw": [model.size.x, model.size.y, model.size.z],
                "estimate": [model.estimate.x, model.estimate.y, model.estimate.z],
                "used": model.photoSize != nil, "yaw": model.yaw,
                "centre": [model.low.x + model.size.x/2, model.low.y + model.size.y/2, model.low.z + model.size.z/2]
            ] as [String: Any])
        } else {
            data = try JSONSerialization.data(withJSONObject: evaluate(trial))
        }
        print(String(decoding: data, as: UTF8.self))
        fflush(stdout)
    }
}
