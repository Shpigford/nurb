import { useEffect, useRef, type ReactNode } from "react";
import { IconButton, SegmentedControl } from "@nurb/ui";
import { Study, useStudy } from "./context";
import { useStudySession, type Tab } from "./session";
import { Personal, Results, type Access } from "./Results";
import { Vote } from "./Vote";
import "./study.css";

const tabs: { value: Tab; label: string }[] = [
  { value: "vote", label: "Vote" },
  { value: "personal", label: "Your picks" },
  { value: "results", label: "Compare models" },
];

function StudyDialog(access: Access) {
  const { tab, open, offline, outdated, profile } = useStudy();
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    // showModal lands on the first tab, which draws a focus ring on a tab that may not be the open one.
    element.focus();
    return () => element.close();
  }, []);
  return (
    <dialog
      ref={dialog}
      tabIndex={-1}
      aria-labelledby="study-title"
      onCancel={() => open(null)}
      onClick={(event) => {
        if (event.target === event.currentTarget) open(null);
      }}
      // One height for every tab, so switching tabs never resizes the dialog.
      className="panel m-auto h-[min(664px,calc(100vh-48px))] w-[min(880px,calc(100vw-48px))] flex-col overflow-hidden p-0 outline-none text-[13px] leading-[18px] text-ink backdrop:bg-scrim/30 open:flex"
    >
      <header className="flex shrink-0 items-center gap-3 border-b border-line-soft py-3 pr-3 pl-5">
        <h1 id="study-title" className="min-w-0 truncate font-display text-[16px] leading-5 font-bold tracking-[-0.02em]">
          Which AI matches your taste?
        </h1>
        {offline && <span className="text-caption shrink-0 text-warn">Offline</span>}
        <SegmentedControl
          className="study-tabs ml-auto shrink-0"
          label="Study view"
          options={tabs}
          value={tab ?? ""}
          onValueChange={(value) => open(value as Tab)}
        />
        <IconButton icon="xmark" label="Close" onClick={() => open(null)} />
      </header>
      <section key={tab} className="flex min-h-0 flex-1 flex-col overflow-y-auto p-5">
        {outdated ? <p className="m-auto text-muted">The study lineup changed. Update Nurb to see the latest models.</p>
          : tab === "vote" ? <Vote /> : tab === "results" ? <Results /> : <Personal {...access} key={profile?.count} />}
      </section>
    </dialog>
  );
}

export default function StudyProvider({ children, ...access }: Access & { children: ReactNode }) {
  const session = useStudySession();
  return (
    <Study.Provider value={session}>
      {children}
      {session.tab && <StudyDialog {...access} />}
    </Study.Provider>
  );
}
