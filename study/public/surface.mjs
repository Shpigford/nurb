// The offline packer stores positions in 1/32 preview pixels. Keep the same
// 840 x 730 orthographic camera, orange print and blue reference as the WebP.
export async function loadView(url, signal) {
  const response = await fetch(url, { signal, priority: 'low' })
  if (!response.ok) throw Error('Missing 3D view')
  const stream = response.body.pipeThrough(new DecompressionStream('gzip'))
  const data = await new Response(stream).arrayBuffer()
  const [yaw, pitch] = new Float32Array(data, 0, 2)
  const [count, split] = new Uint32Array(data, 8, 2)
  const points = new Int16Array(data, 16, count * 3)
  const indices = new Uint16Array(data, 16 + points.byteLength)
  if (!split || split > indices.length || split % 3 || indices.length % 3) throw Error('Invalid 3D view')
  return { yaw, pitch, points, indices, split }
}

const vertex = `#version 300 es
layout(location = 0) in vec3 position;
uniform mat3 camera;
uniform vec2 center, scale;
out vec3 point;
void main() {
  point = position * camera;
  gl_Position = vec4((point.xy - center) * scale, -point.z / 65536., 1.);
}`

const fragment = `#version 300 es
precision highp float;
uniform mat3 camera;
uniform vec3 color;
in vec3 point;
out vec4 pixel;
void main() {
  vec3 n = normalize(cross(dFdx(point), dFdy(point)));
  float key = dot(n, vec3(-.54, .685, .49));
  float rim = pow(max(dot(n, vec3(.69, .71, .14)), 0.), 6.);
  float shine = pow(max(dot(n, vec3(-.31, .4, .863)), 0.), 24.);
  float light = .63 + .12 * key + .36 * max(key, 0.) + .09 * (camera * n).z;
  pixel = vec4((color * light + 24. * rim + 29. * shine + 12. * max(key, 0.)) / 255., 1.);
}`

// Preserve the shared scale until a turn would crop the design.
function project(points, yaw, pitch) {
  const c = Math.cos(yaw), s = Math.sin(yaw)
  const u = Math.cos(pitch), v = Math.sin(pitch)
  const camera = [c, s, 0, -s*v, c*v, u, s*u, -c*u, v]
  let left = Infinity, right = -Infinity, top = -Infinity, bottom = Infinity
  for (let i = 0; i < points.length; i += 3) {
    const x = c*points[i] + s*points[i+1]
    const y = -s*v*points[i] + c*v*points[i+1] + u*points[i+2]
    left = Math.min(left, x)
    right = Math.max(right, x)
    top = Math.max(top, y)
    bottom = Math.min(bottom, y)
  }
  const fit = Math.min(1/32, 840*.91/(right-left), 730*.91/(top-bottom))
  return { camera, center: [(left+right)/2, (top+bottom)/2], scale: [fit/420, fit/365] }
}

// One context and two reusable buffers per side. No animation loop.
export function surface(onLoss) {
  const canvas = document.createElement('canvas')
  canvas.width = 840
  canvas.height = 730
  canvas.setAttribute('aria-hidden', 'true')
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: true })
  if (!gl) throw Error('WebGL unavailable')
  canvas.addEventListener('webglcontextlost', onLoss)
  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  gl.enable(gl.DEPTH_TEST)
  gl.enable(gl.CULL_FACE)
  gl.clearColor(1, 1, 1, 1)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 3, gl.SHORT, false, 0, 0)
  const [camera, center, scale, color] = ['camera', 'center', 'scale', 'color']
    .map(name => gl.getUniformLocation(program, name))
  let uploaded
  return function draw({ points, indices, split, yaw, pitch }, turn, tilt) {
    if (uploaded !== points) {
      gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW)
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW)
      uploaded = points
    }
    const view = project(points, yaw - turn, pitch + tilt)
    gl.uniformMatrix3fv(camera, false, view.camera)
    gl.uniform2fv(center, view.center)
    gl.uniform2fv(scale, view.scale)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.uniform3f(color, 255, 91, 48)
    gl.drawElements(gl.TRIANGLES, split, gl.UNSIGNED_SHORT, 0)
    if (indices.length > split) {
      gl.uniform3f(color, 98, 146, 178)
      gl.drawElements(gl.TRIANGLES, indices.length - split, gl.UNSIGNED_SHORT, split * 2)
    }
    return canvas
  }
}
