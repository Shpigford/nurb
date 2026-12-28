// The page of the app's own window (private_window.rs). It imports nothing of the app's page, so nothing that is typed
// here can reach a chat, a crash report or a log, and it sets text only as text: what it shows can come from a stranger.
import { invoke } from "@tauri-apps/api/core";

interface Shows {
  title: string;
  lines?: string[];
  /** What has to be typed. `name` is how the engine calls it. */
  fields?: { name: string; label: string }[];
  /** The words on the button. */
  yes: string;
}

const at = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const [form, press, leave, said] = [at<HTMLFormElement>("ask"), at<HTMLButtonElement>("press"), at<HTMLButtonElement>("leave"), at("said")];
const typed = () => [...form.querySelectorAll("input")];
const ready = () => (press.disabled = typed().some((field) => !field.value));

/** Nothing can be pressed any more. All that is left is to close it. */
function over(why: unknown) {
  said.textContent = String(why);
  press.remove();
  leave.disabled = false;
  leave.textContent = "Close";
  leave.focus();
}

function show(shows: Shows) {
  at("title").textContent = shows.title;
  for (const line of shows.lines ?? []) at("lines").appendChild(document.createElement("p")).textContent = line;
  for (const { name, label } of shows.fields ?? []) {
    const field = Object.assign(document.createElement("input"), { type: "password", name, autocomplete: "off", spellcheck: false, oninput: ready });
    const holder = at("fields").appendChild(document.createElement("label"));
    holder.append(label, field);
  }
  press.textContent = shows.yes;
  ready();
  (typed()[0] ?? leave).focus();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (press.disabled) return;
  const words = Object.fromEntries(typed().map((field) => [field.name, field.value]));
  press.disabled = leave.disabled = true;
  // The window can stay for minutes, and nothing needs them here any more.
  for (const field of typed()) Object.assign(field, { disabled: true, value: "" });
  said.textContent = "Working on it…";
  invoke<boolean>("private_press", { words }).then((taken) => {
    if (taken) return;
    // It came too soon to be meant for this window.
    said.textContent = "";
    leave.disabled = false;
    for (const field of typed()) Object.assign(field, { disabled: false, value: words[field.name] });
    ready();
  }, over);
});
leave.addEventListener("click", () => void invoke("private_leave"));
document.addEventListener("keydown", (event) => event.key === "Escape" && !leave.disabled && void invoke("private_leave"));
document.addEventListener("contextmenu", (event) => event.preventDefault());

invoke<Shows>("private_shows").then(show, over);
