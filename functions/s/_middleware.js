import { behind, linkFirst } from "../_door.js";
import { FILES } from "../_shares.js";

// A link may show a project by now, so the site is asked before the upload is shown.
export function onRequestGet({ request, env, next }) {
  const [, id, file] = new URL(request.url).pathname.match(/^\/s\/([A-Za-z0-9]{10})(?:\/([^/]+))?\/?$/) ?? [];
  if (!behind(env) || !id || (file && !(file in FILES))) return next();
  return linkFirst(request, env, id, next, !file);
}
