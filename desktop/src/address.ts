/** The address somebody's profile could have, from the name they type: "Robin Rivet" is "robin-rivet". Whole words, as many as fit. */
export function addressFrom(shown: string): string {
  const words = shown.normalize("NFD").toLowerCase().replace(/[^a-z0-9\s-]/g, "").split(/[\s-]+/).filter(Boolean);
  let name = "";
  for (const word of words) {
    const more = (name ? `${name}-${word}` : word).replace(/^[^a-z]+/, "");
    if (name && more.length > 20) break;
    name = more;
  }
  return name.slice(0, 20);
}
