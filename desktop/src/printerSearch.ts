import type { discoverPrinters, NearbyPrinter } from "@nurb/workbench/api";

type Result = Awaited<ReturnType<typeof discoverPrinters>>;

// Printers announce at different intervals. The first attempt can also happen
// before macOS finishes asking for local network permission.
export async function searchNetwork(
  discover: typeof discoverPrinters,
  signal: AbortSignal,
  show: (result: Result, searching: boolean) => void,
) {
  const devices = new Map<string, NearbyPrinter>();
  for (let remaining = 4; remaining > 0 && !signal.aborted; remaining--) {
    const result = await discover(signal);
    if (signal.aborted) return;
    for (const printer of result.printers) devices.set(printer.serial, printer);
    show({ ...result, printers: [...devices.values()] }, remaining > 1);
  }
}
