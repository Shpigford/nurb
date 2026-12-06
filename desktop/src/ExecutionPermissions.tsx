import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import type { PlatformCapabilities } from "./platform";

/** Keep the platform's actual execution boundary visible during setup and later. */
export default function ExecutionPermissions() {
  const [capabilities, setCapabilities] = useState<PlatformCapabilities | null>(null);
  useEffect(() => {
    let active = true;
    invoke<PlatformCapabilities>("platform_info")
      .then((value) => { if (active) setCapabilities(value); })
      .catch(() => {});
    return () => { active = false; };
  }, []);
  if (!capabilities || capabilities.workerSandbox !== "none") return null;
  return (
    <div className="rounded-[6px] border border-line bg-raised p-3 text-[13px] leading-5 text-ink-soft">
      <p className="font-semibold text-ink">Model permissions</p>
      <p>
        On {capabilities.os === "windows" ? "Windows" : "this system"}, model code runs with your account's access to files and the network. Build models from sources you trust. AI agents use their own permission prompts.
      </p>
    </div>
  );
}
