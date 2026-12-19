// Minimal ACP peer for the tool probe: it calls list_projects the way each agent reports it, then starts reading a big library back and never finishes.
import { createInterface } from "node:readline";

const [, , agent] = process.argv;
const sessionId = "probe";
const send = (message) => console.log(JSON.stringify({ jsonrpc: "2.0", ...message }));
const notify = (update) => send({ method: "session/update", params: { sessionId, update } });
const title = { codex: "nurb_app: list_projects", grok: "use_tool", antigravity: "MCP Tool list_projects" }[agent];

for await (const line of createInterface({ input: process.stdin })) {
  const { id, method } = JSON.parse(line);
  const reply = (result) => send({ id, result });
  if (method === "initialize") {
    reply({ protocolVersion: 1, agentCapabilities: { mcpCapabilities: { http: true } } });
  } else if (method === "session/new") {
    reply({ sessionId });
  } else if (method === "session/prompt") {
    notify({ sessionUpdate: "tool_call", toolCallId: "1", title, status: "in_progress" });
    // Grok names the tool only once its call is underway.
    if (agent === "grok") notify({ sessionUpdate: "tool_call_update", toolCallId: "1", title: "nurb_app__list_projects" });
    notify({ sessionUpdate: "tool_call_update", toolCallId: "1", status: "completed" });
    notify({ sessionUpdate: "agent_message_chunk", content: { type: "text", text: "{\"projects\": [" } });
  }
}
