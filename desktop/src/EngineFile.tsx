import { openUrl } from "@tauri-apps/plugin-opener";
import { Button } from "@nurb/ui";
import { engineFileWords } from "./engineFailure";
import { desktopPlatform } from "./platform";

/// A file the engine needs is gone or blocked: what happened, that the designs are
/// safe, and what to do. Setup and the engine screen show the same words.
export default function EngineFile({ file, onRetry }: { file: "missing" | "denied"; onRetry: () => void }) {
  const { title, why, next, help } = engineFileWords(file, desktopPlatform);
  return (
    <div role="alert">
      <h1 className="font-display mt-5 text-[22px] leading-7 tracking-[-0.02em] text-ink">{title}</h1>
      <p className="mt-2 text-[14px] leading-[22px] text-ink-soft">{why}</p>
      <p className="mt-3 text-[14px] leading-[22px] text-ink-soft">{next}</p>
      <div className="mt-5 flex items-center gap-2">
        <Button variant="accent" size="md" className="px-[18px]" onClick={onRetry}>
          Try again
        </Button>
        {help ? (
          <Button variant="outline" size="md" className="px-[18px]" onClick={() => void openUrl(help)}>
            Open the help page
          </Button>
        ) : null}
      </div>
    </div>
  );
}
