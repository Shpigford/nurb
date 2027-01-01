export function restoreDraftText(failed: string, draft: string): string {
  if (!failed) return draft;
  if (!draft) return failed;
  return `${failed}\n\n${draft}`;
}

export function restoreDraftFiles(failed: string[], draft: string[]): string[] {
  return [...new Set([...failed, ...draft])];
}

export type Draft = { text: string; files: string[] };

// Several unsent messages as one draft, in the order they were written: a
// stopped turn's own message, then whatever was queued behind it.
export function foldDrafts(drafts: Draft[]): Draft {
  return drafts.reduceRight<Draft>(
    (later, draft) => ({
      text: restoreDraftText(draft.text, later.text),
      files: restoreDraftFiles(draft.files, later.files),
    }),
    { text: "", files: [] },
  );
}

// A column goes away when its project is left, and the composer's text lives in the
// DOM. Unsent work waits here, by project, until that column mounts again. It is on disk
// too, because the system can end a page that is out of sight and load it again.
const KEY = "nurb.drafts";

function readKept(): Map<string, Draft> {
  try {
    const kept = Object.entries(JSON.parse(localStorage.getItem(KEY) ?? "{}") as Record<string, Partial<Draft> | null>);
    return new Map(kept.map(([key, draft]) => [key, { text: String(draft?.text ?? ""), files: Array.isArray(draft?.files) ? draft.files : [] }]));
  } catch {
    return new Map();
  }
}

const stashed = readKept();

const moved = new Map<string, string>();

/** What is still being written in one chat goes on in another, because the part it was about is gone. */
export function moveDraft(from: string, to: string): void {
  moved.set(from, to);
}

export function stashDraft(key: string, draft: Draft): void {
  const to = moved.get(key);
  if (to) {
    moved.delete(key);
    stashed.delete(key);
    return stashDraft(to, foldDrafts([draft, stashed.get(to) ?? { text: "", files: [] }]));
  }
  if (draft.text.trim() || draft.files.length) stashed.set(key, draft);
  else if (!stashed.delete(key)) return;
  try {
    localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(stashed)));
  } catch {
    // The draft still waits for as long as this page is up.
  }
}

export function unstashDraft(key: string): Draft {
  const draft = stashed.get(key) ?? { text: "", files: [] };
  stashed.delete(key);
  return draft;
}

export class AttachmentDraft {
  private files: string[] = [];
  private pending: Promise<string[]>[] = [];
  private readonly onChange: (files: string[]) => void;

  constructor(onChange: (files: string[]) => void) {
    this.onChange = onChange;
  }

  get current(): string[] {
    return this.files;
  }

  get hasContent(): boolean {
    return this.files.length > 0 || this.pending.length > 0;
  }

  add(paths: string[]): void {
    this.replace(restoreDraftFiles(this.files, paths));
  }

  restore(paths: string[]): void {
    this.replace(restoreDraftFiles(paths, this.files));
  }

  remove(path: string): void {
    this.replace(this.files.filter((file) => file !== path));
  }

  track(task: Promise<string[]>): Promise<void> {
    const pending = task.then((paths) => {
      this.add(paths);
      return paths;
    });
    this.pending.push(pending);
    // The caller reports failures; this branch only keeps settled work out of
    // the next submit boundary without creating an unhandled rejection.
    void pending
      .finally(() => {
        this.pending = this.pending.filter((item) => item !== pending);
      })
      .catch(() => {});
    return pending.then(() => undefined);
  }

  async take(): Promise<string[]> {
    // Snapshot the boundary: pastes begun before submit belong to this turn;
    // anything pasted afterward stays in the next draft.
    const files = [...this.files];
    const pending = [...this.pending];
    const settled = await Promise.allSettled(pending);
    for (const result of settled) {
      if (result.status === "fulfilled") files.push(...result.value);
    }
    const taken = [...new Set(files)];
    this.replace(this.files.filter((path) => !taken.includes(path)));
    return taken;
  }

  private replace(files: string[]): void {
    this.files = files;
    this.onChange(files);
  }
}
