import { expect, it, vi } from "vitest";
import { scrub } from "./crashReports";

vi.mock("@tauri-apps/api/core", () => ({ invoke: vi.fn() }));

it("takes the account's name out of paths on every system, plain and in JSON", () => {
  const said = [
    "/Users/ada/Library/nurb/x.js",
    "/home/ada/.local/share/x.js",
    "C:\\Users\\Ada Lovelace\\AppData\\x.js",
    JSON.stringify({ at: "c:\\Users\\ada\\AppData\\x.js", home: "C:\\Users\\ada" }),
    "file:///C:/Users/ada/x.js",
  ].map(scrub);
  expect(said.join("\n")).not.toMatch(/ada/i);
  expect(said[2]).toBe("~\\AppData\\x.js");
  expect(JSON.parse(said[3])).toEqual({ at: "~\\AppData\\x.js", home: "~" });
  expect(scrub("tauri://localhost/assets/index.js")).toBe("tauri://localhost/assets/index.js");
});
