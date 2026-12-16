// Offline only. Never send CAD files, identifiers from the runs or model names.
import { copyFile, readFile, readdir, mkdir, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { gzipSync } from 'node:zlib'
import { MeshoptSimplifier as meshopt } from 'three/addons/libs/meshopt_simplifier.module.js'

await meshopt.ready

export function pack(raw) {
  const [vertexCount, split] = new Uint32Array(raw, 8, 2)
  const points = new Float32Array(raw, 16, 3 * vertexCount)
  const faces = new Uint32Array(raw, 16 + points.byteLength)
  const weld = meshopt.generatePositionRemap(points, 3)
  // Simplify the print and the reference separately so they can't change colors.
  function simplify(indices) {
    const triangles = indices.map(i => weld[i])
    const target = 3 * Math.ceil(12000 * indices.length / faces.length)
    if (triangles.length <= target) return triangles
    return meshopt.simplify(triangles, points, 3, target, 0.001)[0]
  }
  const print = simplify(faces.subarray(0, split))
  const prop = simplify(faces.subarray(split))
  const indices = new Uint32Array(print.length + prop.length)
  indices.set(print)
  indices.set(prop, print.length)
  const [remap, count] = meshopt.compactMesh(indices)
  if (!print.length || count > 65535) throw Error('Invalid study mesh size')

  // Header = two camera angles, vertex count, number of orange indices.
  const packed = new ArrayBuffer(16 + count * 6 + indices.length * 2)
  new Float32Array(packed, 0, 2).set(new Float32Array(raw, 0, 2))
  new Uint32Array(packed, 8, 2).set([count, print.length])
  const xyz = new Int16Array(packed, 16, count * 3)
  for (let i = 0; i < remap.length; i++) {
    if (remap[i] === 0xffffffff) continue
    for (let axis = 0; axis < 3; axis++) {
      const value = Math.round(points[3 * i + axis] * 32)
      if (!Number.isFinite(value) || Math.abs(value) > 32767) throw Error('Vertex out of bounds')
      xyz[3 * remap[i] + axis] = value
    }
  }
  new Uint16Array(packed, 16 + xyz.byteLength).set(indices)
  return gzipSync(new Uint8Array(packed), { level: 9 })
}

if (import.meta.main) {
  const [source, assets] = process.argv.slice(2)
  const dest = join(assets, 'rotation')
  // Only publish meshes for anonymous images already in the public catalog.
  const files = (await readdir(join(assets, 'models'))).filter(name => /^[a-f0-9]{14}-[01]\.webp$/.test(name))
  if (!files.length) throw Error('No study previews found')
  await mkdir(dest, { recursive: true })
  for (const name of files) {
    const raw = await readFile(join(source, name.replace('.webp', '.raw')))
    const mesh = pack(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength))
    await writeFile(join(dest, name.replace('.webp', '.bin')), mesh)
  }
  const client = join(import.meta.dirname, 'public')
  if (resolve(assets) !== client) {
    for (const file of ['index.html', 'play.css', 'play.js', 'models.mjs', 'report.mjs', 'rotate.mjs', 'surface.mjs']) {
      await copyFile(join(client, file), join(assets, file))
    }
  }
  console.log(`Built the voting page with ${files.length} rotatable views`)
}
