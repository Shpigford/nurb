import { useState } from "react";
import { Button, ConfirmDialog } from "@nurb/ui";
import { MyFace } from "./Face";
import { signIn, signOut, type Person } from "./people";
import { said, Setting, SettingPage } from "./SettingRows";

/** Settings > Your account: who is signed in at nurb.app, and the way out. */
export default function AccountSetting({ person }: { person: Person }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [asking, setAsking] = useState(false);
  const run = (work: () => Promise<void>) => {
    setError("");
    setBusy(true);
    work().catch((e) => setError(said(e))).finally(() => setBusy(false));
  };
  const trouble = error ? <p role="alert" className="text-[13px] leading-[18px] text-pretty text-fail">{error}</p> : null;

  if (person.email === null) {
    return (
      <SettingPage title="Your account" note="You only need one to publish a project or to say that you made one. Everything else works without it.">
        <div className="flex flex-col items-start gap-3">
          <Button variant="accent" disabled={busy} onClick={() => run(() => signIn())}>Sign in</Button>
          {trouble}
        </div>
      </SettingPage>
    );
  }
  return (
    <SettingPage title="Your account" note="Your profile becomes public with the first thing you put on it. Nobody else sees your email address.">
      {person.name ? (
        <div className="flex items-center gap-3.5 rounded-[6px] bg-stage p-3.5">
          <MyFace name={person.shown || person.name} className="size-[52px] rounded-[6px] bg-ground" />
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-[16px] leading-6 font-semibold text-ink">{person.shown || person.name}</span>
            <span className="truncate text-[14px] leading-5 text-ink-soft">{person.address}</span>
          </div>
        </div>
      ) : (
        <Setting title="You have no name yet" note="Pick one before you publish. It’s also the address of your profile.">
          <Button variant="accent" disabled={busy} onClick={() => run(() => signIn(true))}>Pick a name</Button>
        </Setting>
      )}
      <div className="flex flex-col">
        <Setting title="Signed in on this computer" note={person.email}>
          <Button disabled={busy} onClick={() => run(() => signOut(false))}>Sign out</Button>
        </Setting>
        <Setting title="Signed in anywhere else" note="Ends it on every computer, phone and browser, this one too.">
          <Button disabled={busy} onClick={() => setAsking(true)}>Sign out everywhere</Button>
        </Setting>
      </div>
      {trouble}
      {asking ? (
        <ConfirmDialog
          title="Sign out everywhere?"
          confirmLabel="Sign out everywhere"
          onConfirm={() => {
            setAsking(false);
            run(() => signOut(true));
          }}
          onCancel={() => setAsking(false)}
        >
          What you have published stays public. To sign in again you need a new code by email.
        </ConfirmDialog>
      ) : null}
    </SettingPage>
  );
}
