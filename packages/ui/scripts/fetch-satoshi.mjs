// Satoshi is embedded at build time under its Fontshare license, never committed.
import { access, mkdir, mkdtemp, rename, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { download, extractZipMember } from "../../../desktop/scripts/artifacts.mjs";

const fonts = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../fonts");
const out = path.join(fonts, "Satoshi-Variable.ttf");
let temp;
try {
  try { await access(out); process.exit(0); } catch { /* Fetch only missing fonts. */ }
  temp = await mkdtemp(path.join(tmpdir(), "nurb-font-"));
  const archive = path.join(temp, "satoshi.zip");
  await download("https://api.fontshare.com/v2/fonts/download/satoshi", archive);
  await mkdir(fonts, { recursive: true });
  await extractZipMember(archive, "Fonts/TTF/Satoshi-Variable.ttf", out + ".tmp");
  await rename(out + ".tmp", out);
  console.log("fonts: fetched Satoshi into packages/ui/fonts");
} catch (error) {
  await rm(out + ".tmp", { force: true }).catch(() => {});
  console.warn(`fonts: could not fetch Satoshi from Fontshare (${error.message}); headlines fall back to Instrument Sans`);
  if (process.env.NURB_REQUIRE_FONTS === "1") process.exitCode = 1;
} finally {
  if (temp) await rm(temp, { recursive: true, force: true });
}
