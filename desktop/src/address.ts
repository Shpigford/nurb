/** The address somebody's page could have, from the name they type: "Maya Okafor" is "maya", and "Al Bo" is "al-bo". */
export function addressFrom(shown: string): string {
  const words = shown.normalize("NFD").toLowerCase().replace(/[^a-z0-9\s-]/g, "").split(/[\s-]+/).filter(Boolean);
  const name = (words[0]?.length ?? 0) >= 3 ? words[0] : words.join("-");
  return name.replace(/^[^a-z]+/, "").slice(0, 20).replace(/-$/, "");
}
