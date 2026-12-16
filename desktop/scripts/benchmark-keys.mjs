// Publish only the verification key for each packaged executable. Anyone
// with those bytes can also derive the signing key. This filters unofficial
// builds without putting a shared service credential in every download.
import { createHash, createPrivateKey, createPublicKey } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export function verificationKey(bytes) {
  const seed = createHash("sha256").update("nurb benchmark executable v1\n").update(bytes).digest();
  // RFC 8410, Ed25519 private key in PKCS#8.
  const der = Buffer.concat([Buffer.from("302e020100300506032b657004220420", "hex"), seed]);
  const key = createPrivateKey({ key: der, format: "der", type: "pkcs8" });
  return createPublicKey(key).export({ format: "jwk" }).x;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [output, ...binaries] = process.argv.slice(2);
  if (!binaries.length) throw new Error("Missing packaged executables.");
  const keys = binaries.map((file) => verificationKey(readFileSync(file)));
  writeFileSync(output, JSON.stringify(keys));
}
