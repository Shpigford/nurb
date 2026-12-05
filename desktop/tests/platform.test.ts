import { test } from "node:test";
import assert from "node:assert/strict";
import { menuAction } from "../src/platform.ts";

const key = (key: string, mods: Partial<Record<"ctrlKey" | "metaKey" | "altKey" | "shiftKey", boolean>> = {}) => ({
  ctrlKey: false,
  metaKey: false,
  altKey: false,
  shiftKey: false,
  key,
  ...mods,
});

test("Linux's Ctrl shortcuts reach the same actions as the Mac menu bar", () => {
  assert.equal(menuAction(key("n", { ctrlKey: true })), "new-part");
  assert.equal(menuAction(key("O", { ctrlKey: true })), "import-folder");
  assert.equal(menuAction(key("f", { ctrlKey: true })), "find");
  assert.equal(menuAction(key(",", { ctrlKey: true })), "settings");
  assert.equal(menuAction(key("[", { ctrlKey: true })), "library");
});

test("Ctrl+W closes the tab and Ctrl+Shift+[ ] steps through tabs, as the Mac menu does", () => {
  assert.equal(menuAction(key("w", { ctrlKey: true })), "close-tab");
  assert.equal(menuAction(key("{", { ctrlKey: true, shiftKey: true })), "previous-tab");
  assert.equal(menuAction(key("}", { ctrlKey: true, shiftKey: true })), "next-tab");
});

test("plain keys and other modifier sets are left to the page", () => {
  assert.equal(menuAction(key("n")), null);
  assert.equal(menuAction(key("n", { ctrlKey: true, shiftKey: true })), null);
  assert.equal(menuAction(key("w", { ctrlKey: true, altKey: true })), null);
  assert.equal(menuAction(key("w", { metaKey: true })), null);
  assert.equal(menuAction(key("c", { ctrlKey: true })), null);
  assert.equal(menuAction(key("\\", { ctrlKey: true })), null);
});
