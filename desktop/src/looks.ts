import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { useEffect, useMemo, useState } from "react";
import type { Look, Together } from "@nurb/workbench/together";

/** The invitations out to look at a part together. The shell holds them, so closing a tab ends nothing. */
export function useLooks(): Together {
  const [looks, setLooks] = useState<Look[]>([]);
  useEffect(() => {
    let live = true;
    const heard = listen<Look[]>("looks", (event) => setLooks(event.payload));
    void heard.then(() => invoke<Look[]>("look_state")).then((now) => live && setLooks(now)).catch(() => {});
    return () => {
      live = false;
      void heard.then((stop) => stop());
    };
  }, []);
  return useMemo(() => ({
    looks,
    invite: (project, part) => invoke<void>("look_invite", { project, part }),
    end: (part) => void invoke("look_end", { part }),
    point: (part, point) => void invoke("look_point", { part, point }),
    camera,
  }), [looks]);
}

const camera: Together["camera"] = (part, camera) => void invoke("look_camera", { part, camera });
