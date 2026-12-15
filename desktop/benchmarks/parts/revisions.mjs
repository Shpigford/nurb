// Lock the inputs seen by the model. Bump a challenge's grading revision
// explicitly for a new reference solid, check or tolerance.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const read = (name) => readFileSync(new URL(name, import.meta.url), "utf8").replaceAll("\r\n", "\n");

export function revisions() {
  const parts = [...JSON.parse(read("cases.json")), ...JSON.parse(read("advanced.json"))];
  const entries = parts.map(({ id, prompt, fixture, grading = 1 }) => {
    const source = fixture ? read(fixture + ".py") : null;
    const inputs = JSON.stringify([prompt, fixture, source, grading]);
    return [id, createHash("sha256").update(inputs).digest("hex").slice(0, 16)];
  });
  if (new Set(entries.map(([id]) => id)).size !== entries.length) throw Error("Duplicate challenge ID");
  return Object.fromEntries(entries);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log(JSON.stringify(revisions(), null, 2));
}
