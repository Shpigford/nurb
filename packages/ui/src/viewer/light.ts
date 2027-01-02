import {
  AmbientLight,
  DirectionalLight,
  Mesh,
  NeutralToneMapping,
  PCFShadowMap,
  PlaneGeometry,
  PMREMGenerator,
  ShadowMaterial,
  Vector3,
  type Box3,
  type Scene,
  type WebGLRenderer,
  type WebGLRenderTarget,
} from "three"
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js"
import { isDark } from "../theme"

// How much of the light is the room and how much the lamp. Together they put a face that
// looks up at the color it was given, so a filament reads as its swatch.
const ROOM = 0.42
const LAMP = 1.75
/** As bright as the room makes a face that looks up. */
const EVEN = 2.28
const LAMP_FROM = new Vector3(0.4, -0.9, 2.9).normalize()

/** The room a part is seen in: soft light from all around, one lamp overhead, and the shadow it leaves on the bed. */
export class Studio {
  private lamp = new DirectionalLight(0xffffff, LAMP)
  // Pushed back in depth, so it never speckles the edges that lie on the bed.
  private ground = new Mesh(
    new PlaneGeometry(1, 1),
    new ShadowMaterial({ depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: 4, polygonOffsetUnits: 40 })
  )
  private room: WebGLRenderTarget | null = null
  /** Takes the place of the room for what is lit in a simple way. */
  private even = new AmbientLight(0xffffff, 0)

  constructor(private scene: Scene, private dark = isDark) {
    this.lamp.castShadow = true
    this.lamp.shadow.mapSize.set(1024, 1024)
    this.lamp.shadow.radius = 5
    this.ground.receiveShadow = true
    this.ground.visible = false
    // The room is built standing on y, and up is z here.
    scene.environmentRotation.set(Math.PI / 2, 0, 0)
    scene.environmentIntensity = ROOM
    scene.add(this.lamp, this.lamp.target, this.ground, this.even)
    this.tint()
  }

  /** For a computer that is slow at drawing. */
  simple(renderer: WebGLRenderer, { plain, shadow }: { plain: boolean; shadow: boolean }): void {
    this.even.intensity = plain ? EVEN : 0
    this.lamp.castShadow = shadow
    renderer.shadowMap.enabled = shadow
    this.ground.receiveShadow = shadow
  }

  /** Light the room, on a new renderer or on one whose context came back empty. */
  furnish(renderer: WebGLRenderer, mirrored = true): void {
    // A curve that leaves a color alone until it is nearly white, where the others fade it.
    renderer.toneMapping = NeutralToneMapping
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = PCFShadowMap
    // The shadow is the same from every side, so turning the part never draws it again.
    renderer.shadowMap.autoUpdate = false
    if (!mirrored) return
    const maker = new PMREMGenerator(renderer)
    const room = new RoomEnvironment()
    this.room?.dispose()
    this.room = maker.fromScene(room, 0.04)
    this.scene.environment = this.room.texture
    room.dispose()
    maker.dispose()
  }

  /** Point the lamp at what stands on the bed, and have its shadow drawn again. */
  cast(renderer: WebGLRenderer, box: Box3, floor = true): void {
    this.ground.visible = floor && !box.isEmpty()
    renderer.shadowMap.needsUpdate = true
    if (box.isEmpty()) return
    const middle = box.getCenter(new Vector3())
    const reach = box.getSize(new Vector3()).length() / 2 || 1
    this.lamp.target.position.copy(middle)
    this.lamp.position.copy(middle).addScaledVector(LAMP_FROM, reach * 3)
    const { shadow } = this.lamp
    Object.assign(shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: reach, far: reach * 6 })
    shadow.camera.updateProjectionMatrix()
    shadow.normalBias = reach / 250
    this.ground.position.set(middle.x, middle.y, Math.min(0, box.min.z) - reach / 1000)
    this.ground.scale.setScalar(reach * 8)
  }

  /** The bed is almost black in the dark theme, so a shadow has to be stronger there to be seen at all. */
  tint(): void {
    this.ground.material.color.setHex(this.dark() ? 0x000000 : 0x1f3a5c)
    this.ground.material.opacity = this.dark() ? 0.6 : 0.24
  }

  /** The floor and its shadow as a large picture needs them, on that ground. What comes back puts them as they were. */
  forPicture(ground: "light" | "dark" | "none"): () => void {
    const { shadow } = this.lamp
    const fine = (side: number, radius: number) => {
      shadow.mapSize.set(side, side)
      shadow.radius = radius
      // Three makes one of the new size when it draws the next.
      shadow.map?.dispose()
      shadow.map = null
    }
    const was = { dark: this.dark, shown: this.ground.visible }
    this.dark = () => ground === "dark"
    this.tint()
    if (ground === "none") this.ground.visible = false
    fine(4096, 12)
    return () => {
      this.dark = was.dark
      this.tint()
      this.ground.visible = was.shown
      fine(1024, 5)
    }
  }

  dispose(): void {
    this.room?.dispose()
    this.lamp.dispose()
    this.ground.geometry.dispose()
    this.ground.material.dispose()
  }
}
