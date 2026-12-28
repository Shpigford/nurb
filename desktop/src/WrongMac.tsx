import { openUrl } from "@tauri-apps/plugin-opener";
import { Button } from "@nurb/ui";

const RIGHT_ONE = "https://github.com/Shpigford/nurb/releases/latest/download/nurb.dmg";

/// Somebody took the Intel download for a Mac with an Apple chip. macOS translates it, so it would
/// run, slowly, and only until macOS stops doing that.
export default function WrongMac({ onAnyway }: { onAnyway: () => void }) {
  return (
    <>
      <h1 className="font-display mt-5 text-[22px] leading-7 tracking-[-0.02em] text-ink">
        This nurb is for Intel Macs.<br />
        Yours has an Apple chip.
      </h1>
      <p className="mt-2 text-[14px] leading-[22px] text-ink-soft">
        Once the right one has downloaded, quit this nurb, open nurb.dmg and drag nurb into Applications.
      </p>
      <Button variant="accent" size="md" className="mt-5 self-start px-[18px]" onClick={() => void openUrl(RIGHT_ONE)}>
        Get the right nurb
      </Button>
      <button type="button" className="mt-4 self-start text-[13px] font-medium text-ink-soft hover:text-ink" onClick={onAnyway}>
        Set this one up anyway
      </button>
    </>
  );
}
