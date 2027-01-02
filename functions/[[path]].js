import { behind, handOver } from "./_door.js";

// site/_routes.json sends only these addresses here, and nothing but them goes on, whatever that file says one day.
export const OURS = /^\/(@.+|projects(\/.*)?|account|report|rules|terms|sitemap-projects\.xml|api\/v1\/.*)$/;

export function onRequest({ request, env, next }) {
  return behind(env) && OURS.test(new URL(request.url).pathname) ? handOver(request, env) : next();
}
