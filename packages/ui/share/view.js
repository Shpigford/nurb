// The part on a shared link (functions/s/[id]/index.js), to turn around. `npm run share:build` in packages/ui makes
// site/shared-view.js of it, three.js included, and src/shareView.test.ts fails when that file is older than this one.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { LineMaterial } from "three/addons/lines/LineMaterial.js";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";
import { seenFrom } from "../src/viewer/facing.ts";

// The app's look, kept in step with viewer/light.ts and viewer/scene.ts in packages/ui: Z up,
// a soft room, one lamp overhead with its shadow on the bed, and a darker edge on every body.
const BODIES = [0xff5230, 0xe6e1d8, 0x4f8a83, 0x8c6a9e, 0x5b6b80, 0xb98a6a];
const stage = document.getElementById("stage");
// A page that is dark at times says so: data-theme="dark", or "auto" for one that follows the system. Any other is light.
const night = matchMedia("(prefers-color-scheme: dark)");
const isDark = () => stage.dataset.theme === "dark" || (stage.dataset.theme === "auto" && night.matches);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
stage.prepend(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 10000);
camera.up.set(0, 0, 1);
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.shadowMap.autoUpdate = false;
const furnish = () => {
  const maker = new THREE.PMREMGenerator(renderer);
  scene.environment = maker.fromScene(new RoomEnvironment(), 0.04).texture;
  maker.dispose();
  renderer.shadowMap.needsUpdate = true;
};
furnish();
renderer.domElement.addEventListener("webglcontextrestored", furnish);
scene.environmentRotation.set(Math.PI / 2, 0, 0);
scene.environmentIntensity = 0.42;
const key = new THREE.DirectionalLight(0xffffff, 1.75);
key.castShadow = true;
key.shadow.mapSize.set(1024, 1024);
key.shadow.radius = 5;
scene.add(key, key.target);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.enableZoom = false;

const resize = () => {
  const { width, height } = stage.getBoundingClientRect();
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
};
new ResizeObserver(resize).observe(stage);
resize();

new GLTFLoader().load(stage.dataset.part, (gltf) => {
  const meshes = [];
  gltf.scene.traverse((node) => { if (node.isMesh) meshes.push(node); });
  // An assembly's piece names its part and its place after the paint: text@sign@2.
  const told = meshes.map((node) => {
    const [paint, part, at] = (node.userData.name || node.name || (node.parent && node.parent.name) || "").split("@");
    return { node, paint, part, at: at === undefined ? null : Number(at), chosen: /^color-([0-9a-f]{6})-/.exec(paint), printed: paint !== "context" && !paint.startsWith("hardware-") };
  });
  // Where nobody chose a color, each different piece of a set wears its own.
  const anyChosen = told.some((one) => one.chosen);
  const kind = (one) => one.part || "#" + one.at;
  const kinds = [...new Set(told.filter((one) => one.printed && one.at !== null).sort((a, b) => a.at - b.at).map(kind))];
  const tint = (one) => {
    if (anyChosen) return 0;
    if (one.at !== null) return kinds.length > 1 ? kinds.indexOf(kind(one)) : one.at % 2;
    const body = /^body-\d+-(\d+)$/.exec(one.paint);
    return body ? Number(body[1]) : 0;
  };
  const METAL = { "hardware-brass": 0xb5893b, "hardware-steel": 0x5b606a, "hardware-rubber": 0x28282c, "hardware-bulb": 0xf0bd55 };
  for (const one of told) {
    const { node, paint, chosen, printed } = one;
    if (!node.geometry.attributes.normal) node.geometry.computeVertexNormals();
    node.userData.printed = printed;
    const context = paint === "context";
    const bulb = paint === "hardware-bulb";
    // What the design says a thing is made of: a color, and whether it is see-through like glass.
    const look = node.userData.look;
    const clear = !!(look && look.clear);
    const hex = METAL[paint] ?? (context ? (look && look.color ? parseInt(look.color.slice(1), 16) : 0xa9b4a2) : chosen ? parseInt(chosen[1], 16) : paint === "text" ? 0xf4f5f7 : /^piece-\d+-1$/.test(paint) ? 0xb93a1e : BODIES[tint(one) % BODIES.length]);
    node.material = new THREE.MeshStandardMaterial({
      color: hex, metalness: 0, roughness: clear ? 0.2 : METAL[paint] ? 0.45 : 0.85, depthWrite: !clear,
      transparent: clear || (context && !look) || bulb, opacity: clear ? 0.4 : context && !look ? 0.9 : bulb ? 0.45 : 1, side: context ? THREE.DoubleSide : THREE.FrontSide,
      polygonOffset: !paint.endsWith("-paint"), polygonOffsetFactor: 1, polygonOffsetUnits: 1,
    });
    if (clear) node.renderOrder = 3;
    if (context && !look) continue;
    node.castShadow = node.receiveShadow = !bulb && !clear;
    if (node.userData.sculpted) continue;
    const edge = new THREE.Color(hex);
    if (edge.getHSL({}, THREE.SRGBColorSpace).l < 0.2) edge.lerp(new THREE.Color(0xffffff), 0.14);
    else edge.multiplyScalar(clear ? 0.7 : context ? 0.75 : 0.58);
    const lines = new LineSegmentsGeometry().fromEdgesGeometry(new THREE.EdgesGeometry(node.geometry, 25));
    node.add(new LineSegments2(lines, new LineMaterial({ color: edge, linewidth: 1.15, toneMapped: false })));
  }
  // Plated the way a slicer plates it: centred, standing on z = 0.
  // Stood on the printed part, not on a screw head proud of its face.
  const raw = new THREE.Box3();
  gltf.scene.updateMatrixWorld(true);
  gltf.scene.traverse((node) => {
    if (node.isMesh && node.userData.printed) raw.expandByObject(node);
  });
  if (raw.isEmpty()) raw.setFromObject(gltf.scene);
  const at = raw.getCenter(new THREE.Vector3());
  gltf.scene.position.set(-at.x, -at.y, -raw.min.z);
  scene.add(gltf.scene);
  const box = new THREE.Box3().setFromObject(gltf.scene);
  const mid = box.getCenter(new THREE.Vector3());
  const span = box.getSize(new THREE.Vector3()).length();
  // The bed under it, in the app's grid colours, so the part sits on something.
  const size = Math.ceil((span * 1.6) / 10) * 10;
  // The lamp over the part, and the shadow it leaves on the bed.
  const reach = span / 2;
  key.target.position.copy(mid);
  key.position.set(0.4, -0.9, 2.9).normalize().multiplyScalar(reach * 3).add(mid);
  Object.assign(key.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: reach, far: reach * 6 });
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.normalBias = reach / 250;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(reach * 8, reach * 8), new THREE.ShadowMaterial({ color: 0x1f3a5c, opacity: 0.24, depthWrite: false, toneMapped: false }));
  ground.position.set(mid.x, mid.y, Math.min(0, box.min.z) - reach / 1000);
  ground.receiveShadow = true;
  scene.add(ground);
  let grid;
  const lay = () => {
    if (grid) { scene.remove(grid); grid.dispose(); }
    const dark = isDark();
    grid = new THREE.GridHelper(size, size / 10, ...(dark ? [0x252e3b, 0x1a212b] : [0xbcd2e8, 0xcfe0f1]));
    grid.rotation.x = Math.PI / 2;
    grid.position.z = -0.01;
    grid.material.toneMapped = false;
    scene.add(grid);
    ground.material.color.setHex(dark ? 0x000000 : 0x1f3a5c);
    ground.material.opacity = dark ? 0.6 : 0.24;
  };
  lay();
  night.addEventListener("change", lay);
  new MutationObserver(lay).observe(stage, { attributeFilter: ["data-theme"] });
  renderer.shadowMap.needsUpdate = true;
  const dist = (span / (2 * Math.tan((camera.fov * Math.PI) / 360))) * 1.35;
  const corners = (some) => some.flatMap(({ node }) => {
    const { index, attributes } = node.geometry;
    const at = new THREE.Vector3();
    return Array.from({ length: index ? index.count : attributes.position.count }, (_, i) => node.localToWorld(at.fromBufferAttribute(attributes.position, index ? index.getX(i) : i)).toArray()).flat();
  });
  const solid = told.filter(({ node }) => !(node.userData.look && node.userData.look.clear));
  scene.updateMatrixWorld(true);
  const dir = new THREE.Vector3(...seenFrom(corners(solid.filter((one) => one.paint !== "context")), corners(solid.filter((one) => one.paint === "context")), [0.7, -0.75, 0.6])).normalize();
  camera.position.copy(mid).addScaledVector(dir, dist);
  camera.near = span / 100; camera.far = span * 100; camera.updateProjectionMatrix();
  controls.target.copy(mid);
  controls.update();
  stage.classList.add("live");
});

const turn = document.getElementById("turn");
turn.addEventListener("click", () => {
  controls.autoRotate = !controls.autoRotate;
  turn.setAttribute("aria-pressed", String(controls.autoRotate));
});
renderer.setAnimationLoop(() => { controls.update(); renderer.render(scene, camera); });
