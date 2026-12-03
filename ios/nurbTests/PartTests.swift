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
