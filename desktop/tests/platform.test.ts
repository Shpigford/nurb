import { strict as assert } from "node:assert";
import test from "node:test";
import { identifyPlatform, shortcut, shortcutAction, osLabel, credentialStore, applicationFolder, roomForWindowButtons } from "../src/platform.ts";

test("desktop platform identifies Windows and preserves macOS shortcuts", () => {
  assert.equal(identifyPlatform("Win32"), "windows");
  assert.equal(identifyPlatform("MacIntel"), "macos");
  assert.equal(identifyPlatform("Linux x86_64"), "linux");
  assert.equal(identifyPlatform(""), "unknown");
  assert.equal(shortcut("N", "windows"), "Ctrl+N");
  assert.equal(shortcut("N", "macos"), "⌘N");
  assert.equal(osLabel("windows"), "Windows");
  assert.equal(credentialStore("windows"), "Windows Credential Manager");
});

test("installed application folders handle Windows paths, spaces, and Mac bundles", () => {
  assert.equal(applicationFolder(String.raw`C:\Program Files\Bambu Studio\bambu-studio.exe`), "Bambu Studio");
  assert.equal(applicationFolder("C:/Tools/OrcaSlicer/orca-slicer.exe"), "OrcaSlicer");
  assert.equal(applicationFolder("/Applications/BambuStudio.app/Contents/MacOS/BambuStudio"), "Applications");
  assert.equal(applicationFolder("/opt/prusa/bin/prusa-slicer"), "bin");
});

test("Windows answers the menu bar's shortcuts from the keyboard", () => {
  const key = (code: string, extra: Partial<{ shiftKey: boolean; altKey: boolean; metaKey: boolean; ctrlKey: boolean }> = {}) =>
    shortcutAction({ code, ctrlKey: true, shiftKey: false, altKey: false, metaKey: false, ...extra });
  assert.equal(key("KeyN"), "new-part");
  assert.equal(key("KeyO", { shiftKey: true }), "import-file");
  assert.equal(key("KeyW"), "close-tab");
  assert.equal(key("KeyW", { shiftKey: true }), "close-window");
  assert.equal(key("BracketRight", { shiftKey: true }), "next-tab");
  assert.equal(key("Comma"), "settings");
  assert.equal(key("Equal", { shiftKey: true }), "text-bigger");
  assert.equal(key("Minus"), "text-smaller");
  assert.equal(key("Digit0"), "text-reset");
  // Copy, paste and undo stay the webview's own.
  assert.equal(key("KeyC"), null);
  assert.equal(key("KeyZ"), null);
  assert.equal(key("KeyN", { ctrlKey: false }), null);
  assert.equal(key("KeyN", { altKey: true }), null);
});

test("a Flatpak slicer is shown as Flatpak", () => {
  assert.equal(applicationFolder("/usr/bin/flatpak run com.prusa3d.PrusaSlicer"), "Flatpak");
});

test("the header leaves room for the window buttons only where macOS draws them over it", () => {
  assert.equal(roomForWindowButtons("macos", false), true);
  assert.equal(roomForWindowButtons("macos", true), false);
  assert.equal(roomForWindowButtons("windows", false), false);
  assert.equal(roomForWindowButtons("linux", false), false);
});
