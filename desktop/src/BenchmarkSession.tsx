import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import type { Target } from "./benchmarkCoverage";
import type { Report } from "./benchmarkResults";

export type Plan = { target: Target; minutes: number };
type Session = {
  live?: Report;
  board?: string;
  busy: boolean;
  error: string;
  toggle: (plan?: Plan) => Promise<void>;
};
const Context = createContext<Session | null>(null);

export function useBenchmark() {
  return useContext(Context)!;
}

// One subscription for the library, part toolbar and Settings. The runner
// owns the job even while every benchmark surface is closed.
export function BenchmarkProvider({ children }: { children: ReactNode }) {
  const [board, setBoard] = useState<string>();
  const [live, setLive] = useState<Report>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let closed = false;
    let received = false;
    void invoke<string>("benchmark_board").then((url) => { if (!closed) setBoard(url); }).catch((e) => setError(String(e)));
    const off = listen<Report>("benchmark", ({ payload }) => {
      received = true;
      if (!closed) setLive(payload);
    });
    void off.then(() => invoke<Report | null>("benchmark_status")).then((r) => {
      if (r && !closed && !received) setLive(r);
    }).catch((e) => setError(String(e)));
    return () => { closed = true; void off.then((stop) => stop()); };
  }, []);

  async function toggle(plan?: Plan) {
    setBusy(true);
    setError("");
    try {
      if (plan) await invoke("benchmark_start", plan);
      else await invoke("benchmark_stop");
    } catch (e) {
      setError(String(e));
    } finally {
      setBusy(false);
    }
  }

  return <Context.Provider value={{ board, live, error, busy, toggle }}>{children}</Context.Provider>;
}
