import { strict as assert } from "node:assert";
import test from "node:test";
import { identifyPlatform, shortcut, osLabel, credentialStore, applicationFolder } from "../src/platform.ts";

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
