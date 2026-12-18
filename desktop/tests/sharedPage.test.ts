import assert from "node:assert/strict";
import test from "node:test";
import { onRequestGet } from "../../functions/s/[id]/index.js";

async function page(meta: object) {
  const id = "Abcde12345";
  const response = await onRequestGet({
    params: { id },
    request: new Request(`https://nurb.app/s/${id}`),
    env: { SHARES: { get: async () => Response.json({ name: "rail", ...meta }) } },
  });
  assert.equal(response.status, 200);
  return response.text();
}

test("a fixed-size share offers print files without promising sliders on the page or in previews", async () => {
  const html = await page({ fixed: true, params: [], size_mm: [40, 16, 4] });
  assert.match(html, /fixed-size copy/);
  assert.doesNotMatch(html, /Resize it|Drag a slider|adjust it to fit/);
  assert.match(html, /DOWNLOAD 3MF/);
  assert.match(html, /OPEN IN NURB/);
});

test("editable links still explain how to resize a copy", async () => {
  const html = await page({ params: [{ name: "width", kind: "float", value: 40 }] });
  assert.match(html, /Resize it/);
  assert.doesNotMatch(html, /fixed-size copy/);
});
