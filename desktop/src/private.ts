// The page of nurb's modal (private_window.rs). It imports nothing of the app's page, so nothing that is typed
// here can reach a chat, a crash report or a log, and it sets text only as text: what it shows can come from a stranger.
// What it says comes from the engine, one screen after the other (wifi_words.py), or for signing in from people.rs.
import { invoke } from "@tauri-apps/api/core";
import { CARVED, carved, EDGE, FRONT } from "./carved";
import { addressFrom } from "./address";

/** `to` makes a link of the words: a button's act, or `open:` and which page. */
type Line = [words: string, bold: boolean, to?: string][];
/** What is known of a name: that it is free, or why not, with some that are. */
type Seen = { fine?: string; wrong?: string; ideas?: string[] } | null;
interface Picture {
  /** The password on its way to the board, or how it stands between the board and the router. */
  air: "to_board" | "trying" | "on" | "no" | "off";
  name: string;
  /** The board, lying down, as a picture. */
  board?: string;
}
interface Field {
  /** How the engine calls it. */
  name: string;
  label: string;
  secret?: boolean;
  value?: string;
  /** Names the board hears. One that is missing says nothing. */
  heard?: { names: string[]; says: string };
  wrong?: string | boolean | null;
  kind?: "email" | "code" | "name" | "choice" | "area" | "photo" | "take" | "left";
  /** Of a part that is taken off: how many there are, and how many stay. */
  from?: number;
  to?: number;
  /** Stands in front of what is typed. */
  prefix?: string;
  note?: string;
  most?: number;
  /** Nothing has to be there. */
  optional?: boolean;
  choices?: [value: string, label: string][];
  seen?: Seen;
}
interface Screen {
  /** Signing in and publishing, whose words are a little bigger. */
  account?: boolean;
  title: string;
  /** Who they will be, from what they type. */
  card?: boolean;
  picture?: Picture;
  before?: Line[];
  fields?: Field[];
  /** What a question is about, with its picture. */
  about?: { title: string; address: string | null; picture?: string; /** Of a person, whose letter stands in for a photo. */ letter?: boolean; /** Whoever made it. */ by?: { shown: string; picture?: string | null } } | null;
  after?: Line[] | null;
  /** The same question again: what it is about stays as it was. */
  kept?: boolean;
  /** What went wrong, when it isn't about one field. */
  problem?: string | null;
}
interface Shows extends Screen {
  /** The last one is what Enter does. `leave` closes the modal, `open:` opens a page, and `empty` needs nothing typed.
   *  `busy` is what it says once it was pressed: that can take a while, so the modal can still be left. */
  buttons: { act: string; label: string; busy?: string; look: "plain" | "ink" | "accent"; empty?: boolean }[];
  /** What it shows while the engine is at it. */
  working?: Screen;
}

const form = document.getElementById("ask") as HTMLFormElement;
const SVG = "http://www.w3.org/2000/svg";

function el<K extends keyof HTMLElementTagNameMap>(tag: K, set: Partial<HTMLElementTagNameMap[K]> = {}, ...inside: (Node | string)[]): HTMLElementTagNameMap[K] {
  const made: HTMLElementTagNameMap[K] = document.createElement(tag);
  Object.assign(made, set);
  made.append(...inside);
  return made;
}
function draw(tag: string, set: Record<string, string | number>, ...inside: (Node | string)[]) {
  const made = document.createElementNS(SVG, tag);
  for (const [name, value] of Object.entries(set)) made.setAttribute(name, String(value));
  made.append(...inside);
  return made;
}
const stroke = { fill: "none", stroke: "currentColor", "stroke-width": 3, "stroke-linecap": "round", "stroke-linejoin": "round" };

const WAVES = ["M242.7 35.1A14 14 0 0 1 242.7 56.9", "M250.1 25.7A26 26 0 0 1 250.1 66.3", "M257.6 16.4A38 38 0 0 1 257.6 75.6"];

function pictured({ air, name, board }: Picture, moves: boolean) {
  const middle = air === "to_board" ? 287 : 125;
  const it = [
    board ? draw("image", { href: board, x: middle - 74, y: 8, width: 148, height: 62 }) : draw("rect", { x: middle - 69, y: 11, width: 138, height: 57, rx: 4, fill: "#0d8f52" }),
    draw("text", { x: middle, y: 86, "text-anchor": "middle" }, name),
  ];
  const beside =
    air === "to_board"
      ? [
          draw("rect", { x: 8, y: 28, width: 108, height: 36, rx: 3, fill: "var(--color-ground)", stroke: "var(--color-panel-edge)" }),
          ...Array.from({ length: 8 }, (_, n) => draw("circle", { cx: 26 + 11 * n, cy: 46, r: 3.4, fill: "currentColor" })),
          draw("path", { ...stroke, d: "M134 46H180", "stroke-width": 3.4 }),
          draw("path", { d: "M178.7 40.1L188.3 46L178.7 51.9Z", fill: "currentColor", stroke: "currentColor", "stroke-width": 1.5, "stroke-linejoin": "round" }),
        ]
      : [
          draw("g", moves ? { class: "moves" } : {}, ...WAVES.map((d, n) => draw("path", { ...stroke, d, opacity: air === "on" ? 1 : 0.28, style: `animation-delay:${n * 0.18}s` }))),
          draw("rect", { x: 304, y: 44, width: 54, height: 16, rx: 3, fill: "currentColor" }),
          draw("path", { ...stroke, d: "M316 44V24M346 44V24" }),
          ...(air === "no" || air === "off"
            ? [[8, "var(--color-raised)"], [3.4, air === "no" ? "var(--color-fail)" : "var(--color-muted)"]].map(([width, color]) => draw("path", { ...stroke, d: "M276 34l22 22M298 34l-22 22", stroke: color, "stroke-width": width }))
            : []),
        ];
  // The words below it say the same.
  return el("div", { className: "picture" }, draw("svg", { width: 392, height: 92, viewBox: "0 0 392 92", "aria-hidden": "true" }, ...it, ...beside));
}

/** What a link or a button with this act does. */
let follow = (_act: string) => {};
const link = (words: string, act: string) => el("a", { href: "#", className: "link", textContent: words, onclick: (event) => (event.preventDefault(), follow(act)) });
const lines = (all: Line[], className = "lines") => el("div", { className }, ...all.map((line) => el("p", {}, ...line.map(([words, bold, to]) => (to ? link(words, to) : bold ? el("b", {}, words) : words)))));

const TICK = () => draw("svg", { width: 12, height: 12, viewBox: "0 0 12 12", class: "tick" }, draw("path", { ...stroke, d: "M1.5 6.5L4.5 9.5L10.5 2.5", "stroke-width": 1.5 }));

/** The code from an email: one field that looks like six, so pasting and correcting work as anywhere. */
function digits(field: Field, typed: () => void) {
  const input = el("input", { type: "text", name: field.name, value: field.value ?? "", inputMode: "numeric", autocomplete: "one-time-code", maxLength: 6 });
  const cells = Array.from({ length: 6 }, () => el("span"));
  const look = () => {
    const at = document.activeElement === input ? Math.min(input.selectionStart ?? 0, 5) : -1;
    cells.forEach((cell, n) => {
      cell.textContent = input.value[n] ?? "";
      cell.className = n === at ? "here" : "";
    });
  };
  input.addEventListener("input", () => {
    input.value = input.value.replace(/\D/g, "");
    all.classList.remove("wrong");
    look();
    typed();
  });
  // A code is copied with spaces around it, or one in the middle, which the limit of six would cut.
  input.addEventListener("paste", (event) => {
    event.preventDefault();
    input.value = (event.clipboardData?.getData("text") ?? "").replace(/\D/g, "").slice(0, 6);
    input.dispatchEvent(new Event("input"));
  });
  for (const when of ["focus", "blur", "keyup", "select", "click"]) input.addEventListener(when, look);
  const all = el("label", { className: field.wrong ? "digits wrong" : "digits" }, el("span", { className: "unseen" }, field.label), ...cells, input);
  look();
  return all;
}

function choice(field: Field, typed: () => void) {
  const all = el("fieldset", {}, el("legend", { className: "unseen" }, field.label));
  for (const [value, label] of field.choices ?? []) all.append(el("label", {}, el("input", { type: "radio", name: field.name, value, checked: field.value === value, onchange: typed }), el("span", {}, label)));
  return all;
}

/** A part that was used, ticked, with its count before and after. */
function take(field: Field) {
  const box = el("input", { type: "checkbox", name: field.name, value: "on", checked: field.value === "on" });
  return el("label", { className: "row" }, box, el("span", {}, el("b", {}, field.label), el("i", {}, field.note ?? "")), el("span", { className: "counts" }, el("s", {}, `${field.from}`), " → ", el("b", {}, `${field.to}`)));
}

/** A part nobody counted: what is left of it, when the person says so. */
function left(field: Field) {
  const pick = el("select", { name: field.name }, ...(field.choices ?? []).map(([value, label]) => el("option", { value, selected: value === field.value }, label)));
  return el("label", { className: "row" }, el("span", {}, el("b", {}, field.label), el("i", {}, field.note ?? "")), pick);
}

const LONG = 2000;
/** A photo as a small JPEG. Drawing it anew also leaves behind what a camera writes into one, and the engine does both once more. */
async function small(photo: File): Promise<string> {
  const shot = await createImageBitmap(photo, { imageOrientation: "from-image" });
  const scale = Math.min(1, LONG / Math.max(shot.width, shot.height));
  const canvas = el("canvas", { width: Math.round(shot.width * scale), height: Math.round(shot.height * scale) });
  const pen = canvas.getContext("2d")!;
  pen.fillStyle = "#fff";
  pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.drawImage(shot, 0, 0, canvas.width, canvas.height);
  // What goes to the engine in one piece can have four million characters.
  for (const quality of [0.86, 0.7, 0.5]) {
    const url = canvas.toDataURL("image/jpeg", quality);
    if (url.length < 3_500_000) return url.slice(url.indexOf(",") + 1);
  }
  throw new Error("big");
}

function photo(field: Field) {
  const kept = el("input", { type: "hidden", name: field.name, value: field.value ?? "" });
  const file = el("input", { type: "file", accept: "image/*", hidden: true });
  const shot = el("img", { alt: "Your photo" });
  const pick = el("button", { type: "button", className: "plain" });
  const hint = el("span", { className: "hint" });
  const look = (wrong = "") => {
    shot.hidden = !kept.value;
    if (kept.value) shot.src = `data:image/jpeg;base64,${kept.value}`;
    pick.textContent = kept.value ? "Take it off" : field.label;
    hint.textContent = wrong || (field.note ?? "");
    hint.classList.toggle("bad", !!wrong);
  };
  pick.addEventListener("click", () => {
    if (!kept.value) return file.click();
    kept.value = "";
    look();
  });
  file.addEventListener("change", async () => {
    const one = file.files?.[0];
    file.value = "";
    if (!one) return;
    try {
      kept.value = await small(one);
      look();
    } catch {
      look("nurb can’t read this photo. Take a JPEG or PNG.");
    }
  });
  look();
  return el("div", { className: "photo" }, shot, pick, hint, kept, file);
}

function area(field: Field) {
  const input = el("textarea", { name: field.name, value: field.value ?? "", rows: 3 });
  if (field.most) input.maxLength = field.most;
  return el("label", {}, field.label, input);
}

/** Fills in the address from the name until somebody types one, and asks the site whether it is free. */
function named(form: HTMLFormElement, field: Field, hint: HTMLElement, all: HTMLElement) {
  const [shown, input] = ["shown", field.name].map((name) => form.elements.namedItem(name) as HTMLInputElement);
  const card = form.querySelector(".card");
  const ideas = el("div", { className: "ideas" });
  all.after(ideas);
  let own = !!field.value;
  let asked = 0;
  const say = (seen: Seen) => {
    all.classList.toggle("wrong", !!seen?.wrong);
    hint.replaceChildren(...(seen?.wrong ? [seen.wrong] : seen?.fine ? [TICK(), seen.fine] : []));
    ideas.replaceChildren(...(seen?.ideas ?? []).map((idea) => el("button", { type: "button", textContent: idea, onclick: () => ((input.value = idea), (own = true), change()) })));
    card?.classList.toggle("gone", !!seen?.ideas?.length);
  };
  const paint = () => {
    if (!card) return;
    card.querySelector("svg")!.replaceChildren(...block(shown.value));
    card.querySelector("b")!.textContent = shown.value.trim() || "Your name";
    card.querySelector("i")!.textContent = field.prefix + input.value;
  };
  const change = () => {
    paint();
    ready();
    const mine = ++asked;
    if (input.value.length < 3) return say(null);
    setTimeout(async () => {
      if (mine !== asked) return;
      const seen = await invoke<Seen>("private_check", { name: input.value, shown: shown.value }).catch(() => null);
      if (mine === asked && input.isConnected) say(seen);
    }, 400);
  };
  shown.addEventListener("input", () => {
    if (own) return paint();
    input.value = addressFrom(shown.value);
    change();
  });
  input.addEventListener("input", () => {
    // Its rules are the site's: small letters, digits and hyphens.
    const [clean, at] = [input.value.toLowerCase().replace(/[\s_]/g, "-"), input.selectionStart];
    if (clean !== input.value) ((input.value = clean), input.setSelectionRange(at, at));
    own = !!input.value;
    change();
  });
  paint();
  if (field.seen) say(field.seen);
  else if (field.value) change();
}

/** A first letter, cut out of wood. */
const block = (name: string) => carved().map(({ x, y, front }) => draw("text", { ...CARVED, x, y, fill: front ? FRONT : EDGE, stroke: front ? "none" : EDGE }, [...(name.trim() || "?")][0].toUpperCase()));
const who = () => el("div", { className: "card" }, draw("svg", { width: 52, height: 52, viewBox: "0 0 52 52", "aria-hidden": "true" }), el("div", {}, el("b"), el("i")));

function asked(field: Field, typed: () => void) {
  if (field.kind === "code") return digits(field, typed);
  if (field.kind === "choice") return choice(field, typed);
  if (field.kind === "area") return area(field);
  if (field.kind === "photo") return photo(field);
  if (field.kind === "take") return take(field);
  if (field.kind === "left") return left(field);
  const input = el("input", { type: field.secret ? "password" : field.kind === "email" ? "email" : "text", name: field.name, value: field.value ?? "", autocomplete: "off", spellcheck: false });
  if (field.most) input.maxLength = field.most;
  input.setAttribute("autocapitalize", "off");
  input.setAttribute("autocorrect", "off");
  const hint = el("span", { className: "hint" });
  const hold = el("div", { className: field.prefix ? "field prefixed" : "field" }, ...(field.prefix ? [el("span", {}, field.prefix)] : []), input);
  const all = el("label", { className: [field.secret && "secret", field.wrong && "wrong"].filter(Boolean).join(" ") }, field.label, hold);
  if (field.secret) {
    const show = el("button", { type: "button", className: "show", textContent: "Show" });
    show.addEventListener("click", () => {
      const hidden = input.type === "password";
      input.type = hidden ? "text" : "password";
      show.textContent = hidden ? "Hide" : "Show";
      input.focus();
    });
    hold.append(show);
  }
  if (field.wrong || field.heard || field.note || field.kind === "name") all.append(hint);
  if (field.kind === "name") {
    queueMicrotask(() => named(form, field, hint, all));
    return all;
  }
  const look = () => {
    const heard = field.heard?.names.includes(input.value);
    hint.replaceChildren(...(field.wrong ? [String(field.wrong)] : heard ? [TICK(), field.heard!.says] : field.note ? [field.note] : []));
  };
  input.addEventListener("input", () => (look(), typed()));
  look();
  return all;
}

/** What has to be filled in. A photo and an area never have to. */
const inputs = () => [...form.querySelectorAll("input")].filter((input) => input.type !== "hidden" && input.type !== "file");
/** What was typed and chosen, by its name. */
const typed = () => Object.fromEntries([...new FormData(form)].map(([name, value]) => [name, String(value)]));

/** A person's photo, or their letter. */
const face = (name: string, picture: string | null | undefined, side: number) =>
  picture ? el("img", { className: "face", src: picture, alt: "", width: side, height: side }) : draw("svg", { width: side, height: side, viewBox: "0 0 52 52", "aria-hidden": "true" }, ...block(name));
const of = (about: NonNullable<Screen["about"]>) =>
  el("div", { className: about.letter ? "card who" : "card of" }, about.letter ? face(about.title, about.picture, 44) : el("img", { src: about.picture ?? "", alt: "" }), el("div", {}, el("b", {}, about.title), el("i", {}, ...(about.by ? [face(about.by.shown, about.by.picture, 20)] : []), about.address ?? "")));

/** Puts a screen up. The modal becomes as high as it is. */
function put(screen: Screen, buttons: HTMLButtonElement[], moves = false) {
  form.className = screen.account ? "panel account" : "panel";
  form.replaceChildren(
    el("h1", { id: "title" }, screen.title),
    ...(screen.picture ? [pictured(screen.picture, moves)] : []),
    ...(screen.card ? [who()] : []),
    ...(screen.about ? [of(screen.about)] : []),
    ...(screen.before?.length ? [lines(screen.before)] : []),
    ...(screen.fields ?? []).map((field) => asked(field, ready)),
    ...(screen.after?.length ? [lines(screen.after, "lines after")] : []),
    ...(screen.problem ? [el("p", { className: "problem", role: "alert" }, screen.problem)] : []),
    el("footer", {}, ...buttons),
  );
  form.querySelector(".lines")?.setAttribute("role", "status");
  for (const one of form.children) sized.observe(one);
  ready();
}

// The window is as high as the card would like to be. Its words can take another line once the font is there. What is in the
// card is watched too: a card as high as its window stays that high when more comes into it.
const sized = new ResizeObserver(() => void invoke("private_high", { high: form.scrollHeight + 2 }));
sized.observe(form);
function ready() {
  const words = typed();
  const empty = inputs().some((field) => !words[field.name]?.trim() || (field.inputMode === "numeric" && words[field.name].length < field.maxLength));
  for (const button of form.querySelectorAll<HTMLButtonElement>("footer [data-needs]")) button.disabled = empty;
}

const leave = () => void invoke("private_leave");
const openLink = (act: string) => void invoke("private_link", { which: act.slice(5) }).catch(() => {});
const closing = (label: string, className = "plain") => el("button", { type: "button", className, textContent: label, onclick: leave });

function show(shows: Shows) {
  follow = (act) => (act.startsWith("open:") ? openLink(act) : press(shows, act));
  const buttons = shows.buttons.map(({ act, label, look, empty }, n) => {
    if (act === "leave") return closing(label, look);
    const button = el("button", { type: n === shows.buttons.length - 1 ? "submit" : "button", className: look, textContent: label });
    if (!empty) button.dataset.needs = "";
    button.addEventListener("click", (event) => (event.preventDefault(), follow(act)));
    return button;
  });
  put(shows, buttons);
  const wrong = shows.fields?.find((field) => field.wrong || field.seen?.wrong)?.name;
  const first = inputs().find((field) => field.name === wrong) ?? inputs().find((field) => field.type !== "radio" && !field.value) ?? inputs()[0] ?? buttons.at(-1)!;
  first.focus();
}

/** Nothing can be pressed any more. All that is left is to close it. */
function over(why: unknown) {
  put({ title: "That didn’t work", before: [[[String(why), false]]] }, [closing("Close", "ink")]);
  form.querySelector("button")!.focus();
}

/** A large project takes minutes on a slow line. Until it is there, the modal says how far it is. */
function howFar() {
  const [words, bar] = [el("span"), el("i")];
  const line = el("div", { className: "far" }, el("div", { className: "bar" }, bar), words);
  line.setAttribute("role", "status");
  const from = { at: performance.now(), sent: -1 };
  let moved = from.at;
  let last = -1;
  const timer = setInterval(async () => {
    const { sent, all } = await invoke<{ sent: number; all: number }>("private_far").catch(() => ({ sent: 0, all: 0 }));
    // The screen it belongs to is gone.
    if (!form.querySelector("[type=submit]:disabled")) return clearInterval(timer);
    if (all < 5 * MB) return;
    const now = performance.now();
    // A file that broke off is sent anew, and the time before says nothing about it.
    if (from.sent < 0 || sent < last || now - moved > 15_000) [from.at, from.sent] = [now, sent];
    if (sent !== last) [last, moved] = [sent, now];
    const left = ((all - sent) / Math.max(1, sent - from.sent)) * (now - from.at);
    const time = now - from.at < 5_000 || sent <= from.sent ? "" : left < 75_000 ? ", about a minute left" : `, about ${Math.round(left / 60_000)} minutes left`;
    words.textContent = sent >= all ? "All of it is there. One moment…"
      : now - moved > 15_000 ? `Sent ${mb(sent)} of ${mb(all)} MB. There’s no connection right now, and it goes on by itself.`
      : `Sent ${mb(sent)} of ${mb(all)} MB${time}. Keep nurb open. If this computer sleeps, it goes on afterwards.`;
    bar.style.width = `${(sent / all) * 100}%`;
    if (!line.isConnected) {
      form.insertBefore(line, form.querySelector("footer"));
      sized.observe(line);
    }
  }, 500);
}
const MB = 1024 * 1024;
const mb = (bytes: number) => Math.round(bytes / MB);

function press(shows: Shows, act: string) {
  const words = typed();
  // Signing in is a matter of a second, so its screen stays, and only takes no more.
  let slow = 0;
  if (shows.account) {
    const busy = shows.buttons.find((button) => button.act === act)?.busy;
    for (const one of form.elements) (one as HTMLInputElement | HTMLButtonElement).disabled = !busy || (one as HTMLButtonElement).type === "submit";
    if (busy) {
      form.querySelector<HTMLButtonElement>("[type=submit]")!.textContent = busy;
      howFar();
    }
    if (shows.working) slow = window.setTimeout(() => put(shows.working!, [closing("Stop")]), 1500);
  }
  // The fields go with their screen: this one can stay for minutes, and nothing needs them here any more.
  else put(shows.working ?? { title: "One moment…" }, [closing("Stop")], true);
  invoke<{ soon?: boolean; shows?: Shows | null }>("private_press", { act, words }).finally(() => clearTimeout(slow)).then((then) => {
    if (then.shows) return show(then.shows.kept ? { ...then.shows, about: shows.about, after: shows.after } : then.shows);
    // It came too soon to be meant for this modal.
    if (then.soon) show({ ...shows, fields: shows.fields?.map((field) => ({ ...field, value: words[field.name] })) });
  }, over);
}

const dark = matchMedia("(prefers-color-scheme: dark)");
const theme = () => (document.documentElement.dataset.theme = dark.matches ? "dark" : "light");
dark.addEventListener("change", theme);
theme();
form.addEventListener("submit", (event) => event.preventDefault());
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") return leave();
  if (event.key !== "Tab") return;
  // Tab goes round in here, as in every other modal.
  const stops = [...form.querySelectorAll<HTMLElement>("input, select, button, [tabindex]")].filter((one) => !(one as HTMLInputElement).disabled && one.offsetParent);
  const at = stops.indexOf(document.activeElement as HTMLElement);
  const last = event.shiftKey ? 0 : stops.length - 1;
  if (stops.length && (at < 0 || at === last)) (event.preventDefault(), stops[event.shiftKey ? stops.length - 1 : 0].focus());
});
// As in the app (selecting.ts in @nurb/ui, which this page doesn't load): a selection begins only on words or in a field, and the web view's own menu is there only where it has Copy.
const words = (on: Node) => on.nodeType === Node.TEXT_NODE || (on as Element).matches("input, textarea") || [...on.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim());
document.addEventListener("selectstart", (event) => {
  if (words(event.target as Node)) return;
  event.preventDefault();
  if (event.target !== document.body) getSelection()?.removeAllRanges();
});
document.addEventListener("contextmenu", (event) => {
  const selection = getSelection();
  const on = event.target as HTMLElement;
  if (on.matches("input, textarea") || (selection?.toString() && words(on) && selection.getRangeAt(0).intersectsNode(on))) return;
  event.preventDefault();
});

invoke<Shows>("private_shows").then(show, over);
