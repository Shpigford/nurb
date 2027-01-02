// Minimal ACP peer. Record any prompt so refusing a result after sending it cannot pass a privacy test.
import assert from "node:assert/strict";
import { appendFileSync } from "node:fs";
import { createInterface } from "node:readline";

const [, , scenario, file] = process.argv;
const sessionId = "reader";
const send = (message) => console.log(JSON.stringify({ jsonrpc: "2.0", ...message }));
const notify = (update) => send({ method: "session/update", params: { sessionId, update } });
let model = "other";
let mode = "edit";
let thought = "high";
// Codex as it is set to a model that the account lost, with codex-acp's way of saying who is signed in.
const signedIn = { late: "ChatGPT Plus", "api-key": "API key", "own-server": null }[scenario];
let asked = 0;
if (signedIn !== undefined) model = "lost";
if (scenario === "grok") {
  assert.deepEqual(process.argv.slice(4), ["--deny", "*", "--no-memory", "--disable-web-search", "--permission-mode", "plan"]);
  mode = "launch";
}
if (scenario === "antigravity") assert.deepEqual(process.argv.slice(4), ["--sandbox", "--include-default-customizations=false"]);
if (scenario === "opencode" || scenario === "own") {
  const overlay = JSON.parse(process.env.OPENCODE_CONFIG_CONTENT);
  for (const config of [overlay, overlay.agents.title, overlay.agents.plan]) {
    assert.equal(config.model, "picked");
    assert.deepEqual(config.permissions, [{ action: "*", resource: "*", effect: "deny" }]);
  }
}
function option(id, currentValue, values) {
  return { id, name: id, type: "select", category: id, currentValue, options: values.map(value => ({ name: value, value })) };
}

for await (const line of createInterface({ input: process.stdin })) {
  const { id, method, params } = JSON.parse(line);
  const reply = (result) => send({ id, result });
  if (method === "initialize") {
    reply({ protocolVersion: 1, _meta: scenario === "mcp" ? { mcpServers: ["external"] } : {}, agentCapabilities: { promptCapabilities: { image: scenario !== "text" } } });
  } else if (method === "auth/status") {
    asked += 1;
    if (signedIn && asked < 5) setTimeout(() => reply({ state: "unknown" }), 100);
    else reply(signedIn ? { state: "authenticated", accounts: [{ label: signedIn }] } : { state: "unknown" });
  } else if (method === "session/new" || method === "session/set_config_option") {
    if (scenario === "grok" && method === "session/new") {
      assert.equal(params._meta.modelId, "picked");
      model = params._meta.modelId;
    }
    if (params.mcpServers?.length) throw Error("unexpected tools");
    if (params.configId === "model" && scenario !== "wrong-model") model = params.value;
    if (params.configId === "thought_level") thought = params.value;
    if (params.configId === "mode" && scenario !== "unsafe") {
      mode = params.value;
      if (scenario === "reset") model = "other";
    }
    const models = option("model", model, ["other", "picked"]);
    if (signedIn !== undefined) {
      models.options.forEach(listed => { listed.description = "On the account's list."; });
      if (model === "lost") models.options.unshift({ name: model, value: model });
    }
    reply({ sessionId, configOptions: [models, option("mode", mode, ["edit", "read-only", "ask", "plan"]), option("thought_level", thought, ["low", "high"])] });
  } else if (method === "session/prompt") {
    appendFileSync(file, [model, mode, ...params.prompt.map(b => b.type)].join(","));
    if (scenario === "limit") {
      send({ id, error: { code: -32603, message: "You have hit your limit." } });
      continue;
    }
    if (scenario === "tool") notify({ sessionUpdate: "tool_call", toolCallId: "1", title: "edit" });
    notify({ sessionUpdate: "agent_message_chunk", content: { type: "text", text: scenario === "writer" ? thought : "left" } });
    reply({ stopReason: scenario === "cut" ? "max_tokens" : "end_turn" });
  }
}
