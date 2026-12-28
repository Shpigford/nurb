import { generateKeyPairSync } from "node:crypto";
import { cloudflareTest } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

// A key of the kind Apple gives out, made for this run.
const { privateKey, publicKey } = generateKeyPairSync("ec", { namedCurve: "P-256" });
const bindings = {
  APNS_TEAM: "TESTTEAM00",
  APNS_SANDBOX_KEY_ID: "TESTKEYID0",
  APNS_SANDBOX_KEY: privateKey.export({ type: "pkcs8", format: "pem" }) as string,
  REPORTS_KEY: "a key for this run",
  TEST_PUBLIC: publicKey.export({ type: "spki", format: "der" }).toString("base64"),
};

export default defineConfig({
  plugins: [cloudflareTest({ wrangler: { configPath: "./wrangler.jsonc" }, miniflare: { bindings } })],
});
