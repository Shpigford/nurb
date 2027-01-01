import { behind, linkFirst } from "../_door.js";
import { FILES } from "../_shares.js";

// A link may show a project by now, so the site is asked before the upload is shown.
export function onRequestGet({ request, env, next }) {
  const [, id, file] = new URL(request.url).pathname.match(/^\/s\/([A-Za-z0-9]{10})(?:\/([^/]+))?\/?$/) ?? [];
  if (!behind(env) || !id || (file && !(file in FILES))) return next();
  return linkFirst(request, env, id, next, !file);
}

// Chat apps and link checkers often ask for the headers first. It's asked as a GET, because the door takes every other
// method for a change, and the answer goes out without its body.
export async function onRequestHead({ request, env, next }) {
  const answer = await onRequestGet({ request: new Request(request, { method: "GET" }), env, next });
  await answer.body?.cancel();
  return new Response(null, answer);
}
