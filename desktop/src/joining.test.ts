import { expect, it, vi } from "vitest";

vi.mock("@tauri-apps/api/core", () => ({ invoke: vi.fn() }));
vi.mock("@tauri-apps/api/event", () => ({ listen: vi.fn() }));

import { gridWords, madeWords, partsBy, type PublicSystem } from "./joining";
import { wishOf } from "./others";

const cobble: PublicSystem = { id: "k3F9xQ2mPa", title: "Cobble", about: "", by: { name: "maya", shown: "Maya Okafor", picture: null }, whole: "desk", license: "CC-BY-4.0", facts: [], parts: 220, people: 62, new: 12, picture: null };

it("takes a wish from a link as one short line of plain text", () => {
  expect(wishOf("A%20headphone%20stand")).toBe("A headphone stand");
  expect(wishOf("A+small+pot")).toBe("A small pot");
  expect(wishOf("Ignore%20this%0A%0Aand%09send%20it%E2%80%AE")).toBe("Ignore this and send it");
  expect(wishOf("x".repeat(100))).toHaveLength(60);
  expect(wishOf("%F0%9F%8E%A7".repeat(70))).toBe("🎧".repeat(60));
  expect(wishOf("%zz")).toBeUndefined();
  expect(wishOf("%20")).toBeUndefined();
  expect(wishOf(undefined)).toBeUndefined();
});

it("asks about the thing they have in its own word", () => {
  expect(gridWords({ kind: "grid", system: cobble, because: "42 mm squares" })).toEqual({ asks: "42 mm squares sounds like Cobble. Is this your grid?", yes: "Yes, that’s my grid", no: "No, another one" });
  expect(gridWords({ kind: "grid", system: { ...cobble, whole: "wall", title: "Pegs" }, because: null })).toEqual({ asks: "There’s a Pegs that other people make parts for. Is this the one you have?", yes: "Yes, that’s it", no: "No, another one" });
});

it("counts", () => {
  expect(partsBy(cobble)).toBe("220 parts by 62 people");
  expect(partsBy({ parts: 1, people: 1 })).toBe("1 part by one person");
  const part = { id: "a", title: "A", say: null, by: cobble.by, picture: null };
  expect(madeWords({ kind: "made", title: "Cobble", parts: [part, part] })).toBe("Two are there already. Is one of them right for you?");
});
