// The door to people's pages: profiles, projects and accounts are another program, and nurb.app hands it their
// addresses. Which of its links from before belong to a project is known there, so those are asked about first.
//
// It's open only where this project has the service binding PEOPLE. Without it every address answers as if this file
// weren't here.
//
// To close it: set OPEN to false and merge that. The site is without it about a minute later, whatever is bound.
// (By hand: remove the binding in the project's settings on Cloudflare, then retry the last deployment, because a
// binding only changes with a deployment.) Links that forward to a project show their upload again meanwhile.
import { drop, holds, ID, json } from "./_shares.js";

export const OPEN = true;
export const LINK = "Nurb-Old-Link";
const PATIENCE = 3000;
const MOST_TEXT = 64 * 1024;

export const behind = (env) => (OPEN ? env.PEOPLE : undefined);

/** What only nurb.app may say is taken off whatever came from outside. */
function clean(request, link) {
  const headers = new Headers(request.headers);
  headers.delete(LINK);
  if (link) headers.set(LINK, link);
  return headers;
}

// The body, or null when it's more than this address takes.
async function text(request) {
  if (Number(request.headers.get("Content-Length") || 0) > MOST_TEXT) return null;
  const parts = [];
  let size = 0;
  for await (const part of request.body ?? []) {
    if ((size += part.length) > MOST_TEXT) return null;
    parts.push(part);
  }
  return new Uint8Array(await new Blob(parts).arrayBuffer());
}

// A new project can bring a link from before. Its token is compared here, and goes no further.
async function starting(request, env) {
  const sent = await text(request);
  if (!sent) return null;
  const asIs = new Request(request, { headers: clean(request), body: sent, redirect: "manual" });
  let said;
  try {
    said = JSON.parse(new TextDecoder().decode(sent));
  } catch {
    return asIs;
  }
  const link = said?.old_link;
  if (!link || typeof link !== "object") return asIs;
  const { token, ...rest } = link;
  const theirs = ID.test(link.id) && typeof token === "string" && (await holds(env, link.id, token));
  const headers = clean(request, theirs ? link.id : null);
  headers.delete("Content-Length");
  return new Request(request, { headers, body: JSON.stringify({ ...said, old_link: rest }), redirect: "manual" });
}

/** The pages and the app's requests: handed over, and the answer handed back, however long it takes. */
export async function handOver(request, env) {
  try {
    const starts = request.method === "POST" && new URL(request.url).pathname === "/api/v1/projects";
    const asked = starts ? await starting(request, env) : new Request(request, { headers: clean(request), redirect: "manual" });
    if (!asked) return json({ error: "That's too much text.", code: "too_big" }, 413);
    const answer = await behind(env).fetch(asked);
    const response = new Response(answer.body, answer);
    response.headers.delete(LINK);
    return response;
  } catch (error) {
    console.error(error);
    return json({ error: "This isn't available right now. Please try again in a few minutes.", code: "paused" }, 503);
  }
}

// Its answer, or null when there's none in time. A link never waits longer than that for it.
async function ask(env, request) {
  const stop = new AbortController();
  let timer;
  const late = new Promise((go) => (timer = setTimeout(() => (go(null), stop.abort()), PATIENCE)));
  try {
    const answer = await Promise.race([behind(env).fetch(new Request(request, { signal: stop.signal })), late]);
    if (!answer || answer.status < 500) return answer;
    await answer.body?.cancel();
  } catch (error) {
    if (!stop.signal.aborted) console.error(error);
  } finally {
    clearTimeout(timer); // the answer is here, and its body may take its time
  }
  return null;
}

/** A link from before: what the site says about it, or `today` when it's still nurb.app's alone or nobody answers. */
export async function linkFirst(request, env, id, today, isPage = false) {
  const change = request.method !== "GET";
  const asked = change ? new Request(request.url, { method: request.method, headers: { [LINK]: id }, redirect: "manual" }) : new Request(request, { headers: clean(request), redirect: "manual" });
  const answer = await ask(env, asked);
  const says = answer?.headers.get(LINK);
  if (!answer || says === "yours") {
    await answer?.body?.cancel();
    return today();
  }
  const response = new Response(answer.body, answer);
  response.headers.delete(LINK);
  if (says !== "delete") return response;
  try {
    await drop(env, id);
  } catch (error) {
    console.error(error);
    return response; // not shown either way, and it's asked to go again
  }
  // Somebody who opens it reads the page that says so, as for every link that was taken down.
  const page = isPage ? await today() : null;
  const gone = page?.status === 404 ? new Response(page.body, page) : response;
  gone.headers.set(LINK, "deleted");
  return gone;
}
