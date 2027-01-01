import { generateKeyPairSync } from "node:crypto";
import { cloudflareTest } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

// A key of the kind Apple gives out, made for this run.
const { privateKey, publicKey } = generateKeyPairSync("ec", { namedCurve: "P-256" });
// And one of Google's.
const google = generateKeyPairSync("rsa", { modulusLength: 2048 });
const bindings = {
  APNS_TEAM: "TESTTEAM00",
  APNS_SANDBOX_KEY_ID: "TESTKEYID0",
  APNS_SANDBOX_KEY: privateKey.export({ type: "pkcs8", format: "pem" }) as string,
  FCM_KEY: JSON.stringify({
    project_id: "nurb-test",
    client_email: "relay@nurb-test.iam.gserviceaccount.com",
    private_key_id: "1",
    private_key: google.privateKey.export({ type: "pkcs8", format: "pem" }),
  }),
  GOOGLE_PUBLIC: google.publicKey.export({ type: "spki", format: "der" }).toString("base64"),
  REPORTS_KEY: "a key for this run",
  // Each test that needs it switches it on, whatever wrangler.jsonc says.
  THINGS: "off",
  TEST_PUBLIC: publicKey.export({ type: "spki", format: "der" }).toString("base64"),
};

export default defineConfig({
  plugins: [cloudflareTest({ wrangler: { configPath: "./wrangler.jsonc" }, miniflare: { bindings } })],
});
