import assert from "node:assert/strict";
import test from "node:test";
import { JOB_STATES, QUEUE_TYPES, deriveJobState, elapsedLabel, orchestratorQueue, phaseSummary } from "../scripts/lib/jobs-dashboard.mjs";

test("deriveJobState walks the job lifecycle", () => {
  assert.equal(deriveJobState({ merged: true }), JOB_STATES.merged);
  assert.equal(deriveJobState({ hasWorktree: false }), JOB_STATES.queued);
  assert.equal(deriveJobState({ hasWorktree: true, running: true }), JOB_STATES.running);
  assert.equal(deriveJobState({ hasWorktree: true, resultStatus: "blocked" }), JOB_STATES.blocked);
  assert.equal(deriveJobState({ hasWorktree: true, resultStatus: "done", scopeOk: false }), JOB_STATES.guardFailed);
  assert.equal(deriveJobState({ hasWorktree: true, resultStatus: "done", scopeOk: true }), JOB_STATES.review);
  assert.equal(deriveJobState({ hasWorktree: true }), JOB_STATES.stopped);
});

test("phaseSummary counts steps and finished units", () => {
  const progress = { phases: [{ id: "05-build", gate: { approved: false }, steps: [{ status: "done" }, { status: "pending" }], units: [{ steps: [{ status: "done" }] }, { steps: [{ status: "pending" }] }] }] };
  assert.deepEqual(phaseSummary(progress), [{ id: "05-build", finished: 2, total: 4, gateApproved: false, units: { total: 2, done: 1 } }]);
});

test("orchestratorQueue lists reviews, fixes and user gates", () => {
  const jobs = [{ theme: "a", id: "j1", agent: "kiro", filesChanged: 3, state: JOB_STATES.review }, { theme: "a", id: "j2", state: JOB_STATES.blocked }];
  const themes = [{ slug: "a", next: { action: "approve-gate", phase: "05-build", message: "chờ" } }];
  assert.deepEqual(orchestratorQueue(themes, jobs).map((item) => item.type), [QUEUE_TYPES.review, QUEUE_TYPES.fix, QUEUE_TYPES.gate]);
});

test("elapsedLabel formats seconds, minutes and hours", () => {
  assert.equal(elapsedLabel("2026-01-01T00:00:00Z", "2026-01-01T00:00:42Z"), "42s");
  assert.equal(elapsedLabel("2026-01-01T00:00:00Z", "2026-01-01T00:07:00Z"), "7m");
  assert.equal(elapsedLabel("2026-01-01T00:00:00Z", "2026-01-01T01:05:00Z"), "1h05");
});
