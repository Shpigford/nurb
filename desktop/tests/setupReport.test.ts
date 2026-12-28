import assert from "node:assert/strict";
import test from "node:test";
import { REPORT_URL_MAX_LENGTH, setupErrorMessage, setupReportUrl } from "../src/setupReport.ts";

test("setup reports preserve ordinary errors", () => {
  const url = new URL(setupReportUrl("app 0.22.1", "Claude CLI failed"));

  assert.equal(url.searchParams.get("template"), "bug_report.yml");
  assert.equal(url.searchParams.get("version"), "app 0.22.1");
  assert.equal(url.searchParams.get("output"), "Claude CLI failed");
});

test("setup reports fit GitHub's URL limit after encoding", () => {
  const error = "dyld: <missing> & % 😀 ".repeat(1_000);
  const url = setupReportUrl("app 0.22.1", error);
  const output = new URL(url).searchParams.get("output") ?? "";
  const prefix = output.replace(/\n\n\[error truncated\]$/, "");

  assert.ok(url.length <= REPORT_URL_MAX_LENGTH);
  assert.ok(output.endsWith("\n\n[error truncated]"));
  assert.ok(error.startsWith(prefix));
  assert.ok(!prefix.endsWith("\ud83d"));
});

test("without internet the screen has one plain message, and the report everything", () => {
  const error = "Could not reach the internet for the Python download. Check your connection, then Try again. (error sending request for url (https://github.com/x) / Caused by: tcp connect error)";
  assert.equal(setupErrorMessage(error), "Could not reach the internet. Check your connection. nurb goes on by itself when it is back.");
  assert.equal(new URL(setupReportUrl("", error)).searchParams.get("output"), error);
});

test("Windows Application Control blocks are distinct from download failures", () => {
  const error = String.raw`the CAD engine download failed: Failed to query Python interpreter at env\Scripts\python.exe / Caused by: An Application Control policy has blocked this file. (os error 4551)`;
  const message = setupErrorMessage(error);
  assert.match(message, /Windows Application Control/);
  assert.doesNotMatch(message, /download failed/);
  assert.equal(setupErrorMessage("could not start the CAD engine warmup: (os error 4551)"), message);
  assert.equal(new URL(setupReportUrl("", error)).searchParams.get("output"), error);
  const other = "the CAD engine download failed: operation timed out";
  assert.equal(setupErrorMessage(other), other);
});
