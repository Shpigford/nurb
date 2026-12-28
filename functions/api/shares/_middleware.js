import { behind, linkFirst } from "../../_door.js";
import { owns } from "../../_shares.js";

// A change or a removal by whoever has the token. The site is asked whether the link is a project's, never shown the token.
async function change({ request, env, next }) {
  const [, id] = new URL(request.url).pathname.match(/^\/api\/shares\/([A-Za-z0-9]{10})\/?$/) ?? [];
  if (!behind(env) || !id || !(await owns(env, id, request))) return next();
  return linkFirst(request, env, id, next);
}
export { change as onRequestPut, change as onRequestDelete };
