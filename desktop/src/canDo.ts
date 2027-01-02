// What nurb can do: the list on nurb.app/can-do, read from site/can-do.json, put to
// work in the chat. The site's search does the same as `search` here in its own script.

export type CanDoSection = { id: string; name: string; line: string };
export type CanDoItem = {
  section: string;
  name: string;
  line: string;
  words: string[];
  /** How the piece reads inside a request: "…, with a living hinge". Missing on what the app does by itself. */
  add?: string;
  topic?: string;
};
export type CanDoList = { sections: CanDoSection[]; items: CanDoItem[] };

// Words a sentence is held together with, which say nothing about the part.
const QUIET = new Set([
  "a", "an", "the", "and", "or", "of", "to", "in", "on", "at", "by", "so", "it", "is", "be", "i", "me", "my",
  "for", "with", "that", "can", "make", "want", "need", "some", "this", "from", "into", "out", "your", "you",
  "its", "keep", "keeps",
]);

// "skadis" finds SKÅDIS, and "hinges" finds "hinge".
export const fold = (text: string) => text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const tokens = (text: string) => fold(text).split(/[^a-z0-9]+/).filter(Boolean);
const stem = (token: string) => (token.length > 3 && token.endsWith("s") ? token.slice(0, -1) : token);

/** The list as the search box filters it: every word that says something has to fit. */
export function search(list: CanDoList, query: string): CanDoItem[] {
  const words = tokens(query).filter((t) => !QUIET.has(t));
  if (!words.length) return list.items;
  return list.items.filter((item) => {
    const said = [item.name, item.line, ...item.words].flatMap(tokens);
    return words.every((q) => said.some((t) => t.startsWith(q) || t.startsWith(stem(q))));
  });
}

/** The tested pieces a request someone is typing could use, best first. */
export function piecesFor(list: CanDoList, request: string, most = 3): CanDoItem[] {
  const said = ` ${tokens(request).map(stem).join(" ")} `;
  const asked = fold(request);
  // Each item's words as they are matched: stemmed, filler dropped, once each.
  const keys = (item: CanDoItem) =>
    new Set(item.words.filter((word) => !QUIET.has(word)).map((word) => tokens(word).map(stem).join(" ")));
  const known = new Map(list.items.map((item) => [item, keys(item)]));
  // A word half the list shares (lid, mount, box) says nothing about which piece is meant.
  const shared = new Map<string, number>();
  for (const words of known.values()) for (const word of words) shared.set(word, (shared.get(word) ?? 0) + 1);
  const score = (item: CanDoItem) =>
    [...known.get(item)!].filter((word) => shared.get(word)! <= 3 && said.includes(` ${word} `)).length;
  return list.items
    .filter((item) => item.add && !asked.includes(fold(item.add)))
    .map((item) => ({ item, score: score(item) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, most)
    .map(({ item }) => item);
}

/** The composer after a piece is added: it starts a request, or joins the one being typed. */
export function withPiece(request: string, item: CanDoItem): string {
  const add = item.add ?? item.name;
  const typed = request.trimEnd().replace(/[.!]+$/, "");
  if (!typed) return `${add.charAt(0).toUpperCase()}${add.slice(1)} for `;
  return typed.includes(", with ") ? `${typed} and ${add}` : `${typed}, with ${add}`;
}
