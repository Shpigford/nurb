import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { apiBase } from "@nurb/workbench/api";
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
  // On Linux it depends on the kernel, which the engine knows. Until it runs, nobody says that a design is kept in.
  const [walled, setWalled] = useState(false);
  useEffect(() => {
    let active = true;
    fetch(`${apiBase()}/health`)
      .then((said) => said.json())
      .then(({ buildIsolation: here }) => { if (active) setWalled(Boolean(here?.filesystem && here.network)); })
      .catch(() => {});
    return () => { active = false; };
  }, []);
  if (!capabilities || capabilities.workerSandbox !== "none") return null;
  return (
    <div className="rounded-[6px] border border-line bg-raised p-3 text-[13px] leading-5 text-ink-soft">
      <p className="font-semibold text-ink">Model permissions</p>
      <p>
        On {capabilities.os === "windows" ? "Windows" : capabilities.os === "linux" ? "Linux" : "this system"}, {walled ? "AI agents" : "AI agents and model code"} run with your account's access to files and the network, without asking first. Build models from sources you trust.
      </p>
    </div>
  );
}
