functions:
covers: an edge that takes no chamfer at any size, a build in which the engine stopped, and lofts that wander or refuse their polish

## When the kernel fails

- **A batch chamfer failure is not a bad edge.** A call is all or nothing, and each edge chamfers fine on its own, so testing them one at a time says that nothing is wrong. `polish` bisects the set and keeps the halves that build. A chamfer needs more than its own size of face beside something that is never polished, a concave junction, the toe of a structural chamfer or a pocket wall: at 1mm, 1.08mm builds and 1.00mm fails.
- **One edge fails on its own, at every length down to 0.05mm.** Its end lands on a vertex with four faces around it and only three edges between them: two of those faces touch at a point without sharing an edge, and OCCT has no cap for that corner. Chamfer in two passes, so that the first one gives those two faces a real edge to meet along, then reselect from the result.
- **The engine stopped.** A polish on a body assembled from several unions can end OCCT itself, and no Python code can catch that. Polish the simple solids before uniting them, or take those edges out of the set.
- **A chamfer whose end lands exactly where a lofted corner's arc begins fails at every size,** since ruled lofts make those corners cones. Move whatever stands there 0.1mm off the point.
- **A loft through three or more sections wanders unless `ruled=True`.** The smooth default fits one spline through all of them, so every wall and overhang worked out from the sections is silently wrong between them, by millimeters. With two sections the flag changes nothing.
- **A ruled loft between polygons polishes like a prism; a smooth loft to a curve does not.** The rim where a square meets a circle refuses a 1mm chamfer and accepts 0.5, which is under the 0.8mm floor. For a lofted part that gets polished, take ruled polygonal sections; a rim that has to be round anyway is `crown`'s case.
- **Loft does not police its sections.** Two that land nearly in one plane, the shape a `Pos` typo makes, return a sliver of a solid instead of raising. The bounding box and the render catch it.
