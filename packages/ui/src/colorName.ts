/** Plain names for colors, close enough together that the nearest one is what most people would say. */
const NAMES: [string, string][] = [
  ["Black", "#1a1a1a"], ["Black", "#000000"], ["Dark gray", "#4a4d52"], ["Gray", "#8e9094"], ["Light gray", "#c8cbd0"], ["White", "#f2f2ef"], ["White", "#ffffff"],
  ["Cream", "#f6ecd2"], ["Beige", "#dcc9a3"], ["Tan", "#c19a6b"], ["Brown", "#7a4a26"], ["Dark brown", "#43291a"],
  ["Red", "#c8312a"], ["Red", "#f02020"], ["Dark red", "#7d1a1a"], ["Orange", "#f2752e"], ["Orange", "#ff5230"], ["Orange", "#ffa01f"], ["Peach", "#fbc3a0"], ["Gold", "#c9992b"], ["Yellow", "#f4c430"], ["Yellow", "#ffee33"],
  ["Lime", "#a6d92f"], ["Green", "#3a9a4a"], ["Green", "#19e637"], ["Light green", "#9bd9a0"], ["Dark green", "#1e4d2b"], ["Olive", "#6f7030"],
  ["Teal", "#137b7b"], ["Turquoise", "#35c4bd"], ["Light blue", "#9cccf0"], ["Sky blue", "#4da3ff"], ["Blue", "#2a5bb8"], ["Blue", "#1f35e0"], ["Navy", "#1c2748"],
  ["Purple", "#6b3fa0"], ["Lavender", "#c0aee6"], ["Magenta", "#c72a8c"], ["Pink", "#f49ac1"], ["Light pink", "#f9d3e0"],
]

/** Where a color stands in OKLab, in which near means that it looks alike. */
function lab(hex: string): [number, number, number] {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const c = parseInt(hex.slice(at, at + 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s]
}

const places = NAMES.map(([name, hex]) => ({ name, at: lab(hex) }))

/** "Navy" for #1f2a44. The nearest plain name, for reading: the color itself is always the one that is stored. */
export function colorName(hex: string): string {
  const code = /^#[0-9a-f]{3}$/i.test(hex) ? `#${[...hex.slice(1)].map((c) => c + c).join("")}` : hex
  if (!/^#[0-9a-f]{6}$/i.test(code)) return hex
  const at = lab(code)
  const far = (to: number[]) => Math.hypot(...to.map((v, i) => v - at[i]))
  return places.reduce((best, place) => (far(place.at) < far(best.at) ? place : best)).name
}
