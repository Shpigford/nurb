import Foundation
import RealityKit
import Testing
import simd

@testable import nurb

struct GLBTests {
    /// Written by `engine/tests/test_golden_glb.py`, which fails if the engine stops
    /// writing this. The numbers are that file's.
    private func golden() throws -> Data { try Data(contentsOf: repository("engine/tests/golden/part.glb")) }

    @Test func readsWhatTheEngineWrites() throws {
        let bodies = try readGLB(golden())
        #expect(bodies.map(\.name) == ["part", "color-2f6fed-1", "text", "context"])
        let box = Bounds(bodies)
        #expect(simd_distance(box.low, [-20, -10, 0]) < 0.01)
        #expect(simd_distance(box.high, [20, 10, 16]) < 0.01)
        // Only the underside of the bridge is tinted, and it faces down.
        let part = bodies[0]
        let tinted = part.tinted.indices.filter { part.tinted[$0] }
        #expect(!tinted.isEmpty && tinted.count < part.positions.count)
        #expect(tinted.allSatisfy { part.normals[$0].z < -0.99 })
        #expect(part.normals.allSatisfy { abs(length($0) - 1) < 0.01 })
    }

    @Test func drawsABoxesTwelveEdges() throws {
        let blue = try #require(readGLB(golden()).first { $0.name.hasPrefix("color-") })
        #expect(blue.creases().count == 24)
    }

    @Test func refusesABrokenFileWithoutFalling() throws {
        let whole = try golden()
        for cut in [0, 10, 28, 100, whole.count / 2, whole.count - 1] {
            #expect(throws: (any Error).self) { try readGLB(whole.prefix(cut)) }
        }
        #expect(throws: GLBError.self) { try readGLB(Data(repeating: 1, count: 500)) }
    }

    @Test @MainActor func becomesSomethingRealityKitDraws() throws {
        let entity = try PartModel.entity(Solid(golden()))
        // A face mesh for each of four bodies, and an outline for all but the scenery.
        #expect(entity.children.count == 7)
        #expect(entity.visualBounds(relativeTo: nil).extents.x > 39)
    }

    /// The golden file with its scenery under another name.
    private func golden(sceneryAs name: String) throws -> Data {
        let whole = try golden()
        let long = Int(whole[12..<16].enumerated().reduce(UInt32(0)) { $0 | UInt32($1.element) << (8 * $1.offset) })
        var json = String(decoding: whole[20..<20 + long], as: UTF8.self).replacingOccurrences(of: "\"context\"", with: "\"\(name)\"")
        while json.utf8.count % 4 != 0 { json += " " }
        func word(_ value: Int) -> Data { withUnsafeBytes(of: UInt32(value).littleEndian) { Data($0) } }
        let rest = whole[(20 + long)...]
        return whole[0..<8] + word(20 + json.utf8.count + rest.count) + word(json.utf8.count) + whole[16..<20] + Data(json.utf8) + rest
    }

    /// The golden file with this in its `asset`.
    private func golden(extras: String) throws -> Data {
        let whole = try golden()
        let long = Int(whole[12..<16].enumerated().reduce(UInt32(0)) { $0 | UInt32($1.element) << (8 * $1.offset) })
        var json = String(decoding: whole[20..<20 + long], as: UTF8.self).replacingOccurrences(of: #""asset":{"#, with: #""asset":{"extras":\#(extras),"#)
        while json.utf8.count % 4 != 0 { json += " " }
        func word(_ value: Int) -> Data { withUnsafeBytes(of: UInt32(value).littleEndian) { Data($0) } }
        let rest = whole[(20 + long)...]
        return whole[0..<8] + word(20 + json.utf8.count + rest.count) + word(json.utf8.count) + whole[16..<20] + Data(json.utf8) + rest
    }

    @Test @MainActor func aPartStandsTheWayItIsUsedAndASpotOnItStaysTheDesigns() throws {
        // +Y of the design is up, and its bed is the wall.
        let stands = ##"{"stands":{"turn":[1,0,0,0,0,-1,0,1,0],"clear":false,"from":[0.7,-0.75,0.6],"patch":{"on":"wall","points":[[0,0,0],[9,0,0],[0,9,0]],"faces":[[0,1,2]],"color":"#64748b","share":0.2}}}"##
        let (drawn, used) = try (Solid(golden()), Solid(golden(extras: stands)))
        #expect(used.box.high.z == drawn.box.high.y && used.box.low.y == -drawn.box.high.z)
        #expect(used.frame.radius >= used.box.radius && used.frame.radius < used.box.radius * 3)
        // The wall is one more thing to draw, and nothing to point at.
        #expect(try PartModel.entity(used).children.count == PartModel.entity(drawn).children.count + 1)
        let from = SIMD3<Float>(1, 2, 300)
        let there = try #require(drawn.hit(Ray(from: from, along: [0, 0, -1])))
        let here = try #require(used.hit(Ray(from: used.turn * from, along: used.turn * SIMD3(0, 0, -1))))
        #expect(simd_distance(used.turn.transpose * here.point, there.point) < 0.001)
        // What this app can't read shows the part as it is drawn.
        for odd in [#"{"stands":{"turn":[1,0],"clear":false}}"#, #"{"stands":{"later":1}}"#, #"{"in_use":{}}"#] {
            #expect(try Solid(golden(extras: odd)).box == drawn.box)
        }
    }

    @Test @MainActor func aStandInThatMovesIsStillBesideThePart() throws {
        let still = try Solid(golden())
        let moving = try Solid(golden(sceneryAs: "context@@4"))
        #expect(moving.pieces.last?.name == "context@@4")
        #expect(moving.box == still.box)
        #expect(moving.pieces.map(\.outline.count) == still.pieces.map(\.outline.count) && moving.pieces.last?.outline.isEmpty == true)
        // Straight down onto the middle of it, where a printed piece would answer.
        let points = try #require(moving.pieces.last).positions
        let from = SIMD3((points.map(\.x).min()! + points.map(\.x).max()!) / 2 + 0.1, (points.map(\.y).min()! + points.map(\.y).max()!) / 2 + 0.2, 500)
        let down = Ray(from: from, along: [0, 0, -1])
        #expect(try Solid(golden(sceneryAs: "part@tray@4")).hit(down) != nil)
        #expect(moving.hit(down)?.point == still.hit(down)?.point)
    }
}

struct OrbitTests {
    @Test func aPartThatFitStillFitsWhenTheWindowChangesShape() {
        let box = Bounds([Body(name: "part", positions: [[0, 0, 0], [90, 20, 10]], normals: [], tinted: [], indices: [])])
        var (moved, fitted) = (Orbit(), Orbit())
        moved.fit(box, aspect: 1.1)
        moved.reshape(from: 1.1, to: 0.6)
        fitted.fit(box, aspect: 0.6)
        #expect(abs(moved.distance - fitted.distance) < 0.01)
    }

    private let box = Bounds([Body(name: "part", positions: [[0, 0, 0], [40, 20, 10]], normals: [], tinted: [], indices: [])])

    @Test func aRebuildLeavesTheViewAlone() {
        var orbit = Orbit()
        orbit.fit(box, aspect: 0.6)
        orbit.turn(120, -40)
        let before = orbit
        orbit.follow(Bounds([Body(name: "part", positions: [[0, 0, 0], [44, 20, 10]], normals: [], tinted: [], indices: [])]), aspect: 0.6)
        #expect((orbit.yaw, orbit.pitch, orbit.distance) == (before.yaw, before.pitch, before.distance))
        #expect(orbit.target == before.target)
    }

    @Test func aPartThatBecameAnotherSizeIsFramedAgain() {
        var orbit = Orbit()
        orbit.fit(box, aspect: 0.6)
        let before = orbit.distance
        orbit.follow(Bounds([Body(name: "part", positions: [[0, 0, 0], [400, 200, 100]], normals: [], tinted: [], indices: [])]), aspect: 0.6)
        #expect(orbit.distance > before * 5)
    }

    @Test func staysOutOfThePartAndWithinReach() {
        var orbit = Orbit()
        orbit.fit(box, aspect: 1)
        orbit.zoom(by: 1000)
        #expect(orbit.distance >= orbit.radius * 0.6)
        orbit.zoom(by: 0.00001)
        #expect(orbit.distance <= orbit.radius * 20)
        orbit.turn(0, 10_000)
        #expect(orbit.pitch < .pi / 2)
    }

    @Test func aNarrowScreenStandsFurtherBack() {
        var (tall, wide) = (Orbit(), Orbit())
        tall.fit(box, aspect: 0.5)
        wide.fit(box, aspect: 2)
        #expect(tall.distance > wide.distance)
    }
}

struct ThemeTests {
    /// The desktop's tokens are the source, and this is what keeps the phone's the same.
    @Test func theColorsAreTheDesktops() throws {
        let css = try String(contentsOf: repository("packages/ui/tokens.css"), encoding: .utf8)
        let halves = css.components(separatedBy: #":root[data-theme="dark"]"#)
        #expect(halves.count == 2)
        func hex(_ name: String, in text: String) throws -> UInt32? {
            guard let found = text.firstMatch(of: try Regex("--color-\(name): #([0-9a-f]{6});", as: (Substring, Substring).self)) else { return nil }
            return UInt32(found.1, radix: 16)
        }
        for (name, (light, dark)) in Theme.tokens {
            #expect(try hex(name, in: halves[0]) == light, "\(name)")
            // A token the dark theme does not name keeps its light value.
            #expect(try hex(name, in: halves[1]) ?? light == dark, "\(name) dark")
        }
    }
}

struct SpotTests {
    private func golden() throws -> Solid { try Solid(Data(contentsOf: repository("engine/tests/golden/part.glb"))) }

    /// The desktop's own cases, from packages/workbench/src/spot.test.ts.
    @Test func saysWhatTheDesktopSays() {
        #expect(Spot(point: [12.04, -3.96, 42], normal: [0, 0, 1]).line == "This spot on the part: 12, -4, 42 mm, on a face pointing up.")
        #expect(Spot(point: [0, 5.25, 1], normal: [-1, 0, 0]).line == "This spot on the part: 0, 5.3, 1 mm, on a side face pointing -X.")
        #expect(Spot(point: [1, 2, 3], normal: [0.6, 0, 0.8]).line == "This spot on the part: 1, 2, 3 mm, on a sloped face.")
        // Where a half goes is JavaScript's choice, and so is the zero without a sign.
        #expect(Spot(point: [-0.25, -0.04, -1.5], normal: [0, -1, 0]).line == "This spot on the part: -0.2, 0, -1.5 mm, on a side face pointing -Y.")
    }

    /// Each line through the part gives the desktop's own sentence, which
    /// packages/workbench/src/goldenSpots.test.ts holds the desktop to.
    @Test func namesASpotTheDesktopWould() throws {
        struct Case: Decodable { let from, to: SIMD3<Float>; let spot: String? }
        let cases = try JSONDecoder().decode([Case].self, from: Data(contentsOf: repository("engine/tests/golden/spots.json")))
        let solid = try golden()
        #expect(cases.count(where: { $0.spot != nil }) == 8)
        for at in cases {
            let hit = solid.hit(Ray(from: at.from, along: normalize(at.to - at.from)))
            #expect(hit.map { Spot(point: $0.point, normal: $0.normal).line } == at.spot)
        }
    }

    @Test func comesBackOutOfAMessage() {
        let spot = Spot(point: [12, -4, 42], normal: [0, 0, 1])
        let sent = Spot.join([spot], "make this wall thicker")
        #expect(sent == "\(spot.line)\nmake this wall thicker")
        #expect(Spot.split(sent).spots == [spot] && Spot.split(sent).words == "make this wall thicker")
        #expect(Spot.split("no spots here").spots.isEmpty && spot.point == [12, -4, 42])
    }

    @Test func aFingerLandsOnThePartAndTheMarkUnderTheFinger() throws {
        let solid = try golden()
        let size = CGSize(width: 390, height: 320)
        var orbit = Orbit()
        orbit.fit(solid.box, aspect: 390 / 320)
        var landed = 0
        for x in stride(from: 20.0, to: 390, by: 37) {
            for y in stride(from: 20.0, to: 320, by: 41) {
                guard let hit = solid.hit(orbit.ray(at: CGPoint(x: x, y: y), in: size)) else { continue }
                landed += 1
                let back = try #require(orbit.place(of: hit.point, in: size))
                #expect(abs(back.x - x) < 0.5 && abs(back.y - y) < 0.5)
                #expect(dot(hit.normal, hit.point - orbit.eye) < 0, "the near side, seen from outside")
                #expect(!solid.hides(hit.point, from: orbit.eye))
            }
        }
        #expect(landed > 8)
    }

    /// Straight down onto the part, where the answer can be read off its sizes.
    @Test func aSpotIsInThePartsOwnMillimeters() throws {
        let solid = try golden()
        let top = try #require(solid.hit(Ray(from: [-18, 0, 100], along: [0, 0, -1])))
        #expect(abs(top.point.x + 18) < 0.001 && top.point.z > 0 && top.normal.z > 0.99)
        let under = [solid.box.low.x, solid.box.low.y, -50] + SIMD3<Float>(2, 2, 0)
        #expect(solid.hit(Ray(from: under, along: [0, 0, 1]))?.normal.z ?? -1 < -0.99)
        #expect(solid.hides([top.point.x, top.point.y, solid.box.low.z], from: [-18, 0, 100]))
        #expect(solid.hit(Ray(from: [500, 500, 100], along: [0, 0, -1])) == nil)
    }

    @Test func whatIsCutIsNeverAPrint() throws {
        let read = { (hardware: String, steps: String) in
            try JSONDecoder.nurb.decode(PartDetail.self, from: Data(#"{"findings":[],"hardware":[\#(hardware)],"next_steps":[\#(steps)]}"#.utf8))
        }
        let panel = #"{"kind":"sheet","name":"Left end","count":2,"note":"Cut from 3/4 in plywood, 800 × 603 mm"}"#
        let screw = #"{"kind":"screw","name":"M3 × 8 mm screw","count":4}"#
        let file = #"{"id":"print_file","label":"Get the print file"}"#
        let colors = #"{"id":"colors","label":"Suggest colors","say":"Suggest colors."}"#
        let cut = try read("\(screw),\(panel)", colors)
        #expect(cut.mixed && cut.unprinted && cut.hardware?.map(\.way) == [.buy, .cut])
        let both = try read(panel, file)
        #expect(both.mixed && !both.unprinted)
        // Something to fix hides the file's step, which says nothing about what is printed.
        #expect(try !read(panel, #"{"id":"fix","label":"Fix this","say":"Thin."}"#).unprinted)
        let prints = try read(screw, colors)
        #expect(!prints.mixed && !prints.unprinted)
    }
}
