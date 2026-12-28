// The page of the app's own window (private_window.rs). It imports nothing of the app's page, so nothing that is typed
// here can reach a chat, a crash report or a log, and it sets text only as text: what it shows can come from a stranger.
// What it says comes from the engine, one screen after the other (wifi_words.py).
import { invoke } from "@tauri-apps/api/core";

type Line = [words: string, bold: boolean][];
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
  wrong?: string;
}
interface Screen {
  title: string;
  picture?: Picture;
  before?: Line[];
  fields?: Field[];
  after?: Line[];
}
interface Shows extends Screen {
  /** The last one is what Enter does. `leave` closes the window, and `empty` needs nothing typed. */
  buttons: { act: string; label: string; look: "plain" | "ink" | "accent"; empty?: boolean }[];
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

const lines = (all: Line[], className = "lines") => el("div", { className }, ...all.map((line) => el("p", {}, ...line.map(([words, bold]) => (bold ? el("b", {}, words) : words)))));

function asked(field: Field, typed: () => void) {
  const input = el("input", { type: field.secret ? "password" : "text", name: field.name, value: field.value ?? "", autocomplete: "off", spellcheck: false });
  input.setAttribute("autocapitalize", "off");
  input.setAttribute("autocorrect", "off");
  const hint = el("span", { className: "hint" });
  const hold = el("div", { className: "field" }, input);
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
  if (field.wrong || field.heard) all.append(hint);
  const look = () => {
    const heard = field.heard?.names.includes(input.value);
    hint.replaceChildren(...(field.wrong ? [field.wrong] : heard ? [draw("svg", { width: 12, height: 12, viewBox: "0 0 12 12" }, draw("path", { ...stroke, d: "M1.5 6.5L4.5 9.5L10.5 2.5", "stroke-width": 1.5 })), field.heard!.says] : []));
  };
  input.addEventListener("input", () => (look(), typed()));
  look();
  return all;
}

const inputs = () => [...form.querySelectorAll("input")];

/** Puts a screen up. The window becomes as high as it is. */
function put(screen: Screen, buttons: HTMLButtonElement[], moves = false) {
  form.replaceChildren(
    el("h1", {}, screen.title),
    ...(screen.picture ? [pictured(screen.picture, moves)] : []),
    ...(screen.before?.length ? [lines(screen.before)] : []),
    ...(screen.fields ?? []).map((field) => asked(field, ready)),
    ...(screen.after?.length ? [lines(screen.after, "lines after")] : []),
    el("footer", {}, ...buttons),
  );
  form.querySelector(".lines")?.setAttribute("role", "status");
  ready();
  void fit();
}

/** What a system counts in besides the page, like its title bar: found once, by what the page really got. */
let besides = 0;
async function fit() {
  const high = () => Math.ceil(form.getBoundingClientRect().height);
  for (let tries = 0; tries < 2; tries++) {
    await invoke("private_high", { high: high() + besides });
    await new Promise((done) => setTimeout(done, 60));
    if (innerHeight === high()) return;
    besides += high() - innerHeight;
  }
}
function ready() {
  const empty = inputs().some((field) => !field.value);
  for (const button of form.querySelectorAll<HTMLButtonElement>("footer [data-needs]")) button.disabled = empty;
}

const leave = () => void invoke("private_leave");
const closing = (label: string, className = "plain") => el("button", { type: "button", className, textContent: label, onclick: leave });

function show(shows: Shows) {
  const buttons = shows.buttons.map(({ act, label, look, empty }, n) => {
    if (act === "leave") return closing(label, look);
    const button = el("button", { type: n === shows.buttons.length - 1 ? "submit" : "button", className: look, textContent: label });
    if (!empty) button.dataset.needs = "";
    button.addEventListener("click", (event) => (event.preventDefault(), press(shows, act)));
    return button;
  });
  put(shows, buttons);
  (inputs().find((field) => !field.value) ?? inputs()[0] ?? buttons.at(-1)!).focus();
}

/** Nothing can be pressed any more. All that is left is to close it. */
function over(why: unknown) {
  put({ title: "That didn’t work", before: [[[String(why), false]]] }, [closing("Close", "ink")]);
  form.querySelector("button")!.focus();
}

function press(shows: Shows, act: string) {
  const words = Object.fromEntries(inputs().map((field) => [field.name, field.value]));
  // The fields go with their screen: this one can stay for minutes, and nothing needs them here any more.
  put(shows.working ?? { title: "One moment…" }, [closing("Stop")], true);
  invoke<{ soon?: boolean; shows?: Shows | null }>("private_press", { act, words }).then((then) => {
    if (then.shows) return show(then.shows);
    // It came too soon to be meant for this window.
    if (then.soon) show({ ...shows, fields: shows.fields?.map((field) => ({ ...field, value: words[field.name] })) });
  }, over);
}

const dark = matchMedia("(prefers-color-scheme: dark)");
const theme = () => (document.documentElement.dataset.theme = dark.matches ? "dark" : "light");
dark.addEventListener("change", theme);
theme();
form.addEventListener("submit", (event) => event.preventDefault());
document.addEventListener("keydown", (event) => event.key === "Escape" && leave());
document.addEventListener("contextmenu", (event) => event.preventDefault());

invoke<Shows>("private_shows").then(show, over);
