import assert from "node:assert/strict";
import test from "node:test";
import { submitForm } from "../src/submitForm.ts";

test("submits a form on a WebKit without requestSubmit (Safari 15)", () => {
  const seen: Event[] = [];
  const form = { dispatchEvent: (event: Event) => (seen.push(event), true) } as unknown as HTMLFormElement;
  submitForm(form);
  assert.equal(seen.length, 1);
  assert.equal(seen[0]!.type, "submit");
  // React's onSubmit is delegated from the root, and the handler calls preventDefault.
  assert.equal(seen[0]!.bubbles, true);
  assert.equal(seen[0]!.cancelable, true);
});

test("a missing form is a no-op", () => {
  submitForm(null);
  submitForm(undefined);
});
