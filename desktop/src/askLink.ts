// "Ask nurb for this" on a page arrives as nurb://ask?text=…. Any web page can send one, so what it
// asks for has to be all there to read before the person sends it.

const LONGEST = 500;

/** What the link asks for, as it goes in the chat box, or null when it says nothing. */
export function askedFor(link: string): string | null {
  let text: string | null;
  try {
    text = new URL(link).searchParams.get("text");
  } catch {
    return null;
  }
  return (
    text
      // Letters nobody can see could tell the AI something the box doesn't show. Those left are the ones that join an emoji or a word.
      ?.replace(/(?![\u200c\u200d\ufe0e\ufe0f])\p{Default_Ignorable_Code_Point}/gu, "")
      // One line, so nothing waits further down.
      .replace(/[\s\p{Cc}]+/gu, " ")
      .trim()
      .slice(0, LONGEST)
      .replace(/[\ud800-\udbff]$/, "") || null // half an emoji
  );
}
