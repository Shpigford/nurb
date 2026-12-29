import assert from "node:assert/strict";
import { test } from "node:test";
import { addressFrom } from "../src/address.ts";

test("a name suggests an address that the site takes", () => {
  assert.equal(addressFrom("Robin Rivet"), "robin-rivet");
  assert.equal(addressFrom("Zoë"), "zoe");
  assert.equal(addressFrom("Al Bo"), "al-bo");
  assert.equal(addressFrom("3D Tom"), "d-tom");
  assert.equal(addressFrom("Bartholomew the Third of Kent"), "bartholomew-the");
  assert.equal(addressFrom("木村"), "");
});
