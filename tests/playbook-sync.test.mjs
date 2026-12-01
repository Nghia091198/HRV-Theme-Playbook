import { test } from "node:test";
import assert from "node:assert/strict";
import { createProgress, syncSteps } from "../scripts/lib/playbook.mjs";

const manifestWith = (stepsA, stepsB) => ({
  version: 1,
  phases: [
    { id: "A", reads: ["a.md"], steps: stepsA.map((id) => ({ id, title: `Bước ${id}` })), gate: "g" },
    { id: "B", reads: ["b.md"], steps: stepsB.map((id) => ({ id, title: `Bước ${id}` })), gate: "g" },
  ],
});

const at = "2026-12-01T00:00:00.000Z";

function started(manifest) {
  const progress = createProgress(manifest, { theme: "t", createdAt: at });
  progress.phases[0].reads["a.md"] = at;
  Object.assign(progress.phases[0].steps[0], { status: "done", evidence: "file", at });
  return progress;
}

test("syncSteps thêm bước mới ở cuối dạng pending, giữ bước đã làm, cập nhật tiêu đề", () => {
  const progress = started(manifestWith(["A.1", "A.2"], ["B.1"]));
  const manifest = manifestWith(["A.1", "A.2", "A.3"], ["B.1", "B.2"]);
  manifest.phases[0].steps[0].title = "Tên mới";
  const { progress: synced, changes } = syncSteps(progress, manifest);
  assert.deepEqual(synced.phases[0].steps.map((step) => [step.id, step.status]), [["A.1", "done"], ["A.2", "pending"], ["A.3", "pending"]]);
  assert.equal(synced.phases[0].steps[0].title, "Tên mới");
  assert.equal(synced.phases[0].steps[0].evidence, "file");
  assert.deepEqual(changes, [{ phase: "A", added: ["A.3"], removed: [] }, { phase: "B", added: ["B.2"], removed: [] }]);
});

test("syncSteps từ chối chèn bước trước bước đã làm, xoá bước đã làm, thêm bước vào giai đoạn đã duyệt", () => {
  const progress = started(manifestWith(["A.1", "A.2"], ["B.1"]));
  assert.throws(() => syncSteps(progress, manifestWith(["A.0", "A.1", "A.2"], ["B.1"])), /sai thứ tự/);
  assert.throws(() => syncSteps(progress, manifestWith(["A.2"], ["B.1"])), /A\.1 đã done/);
  const approved = structuredClone(progress);
  approved.phases[0].steps.forEach((step) => Object.assign(step, { status: "done", evidence: "x", at }));
  approved.phases[0].gate = { approved: true, quote: "duyệt", at };
  assert.throws(() => syncSteps(approved, manifestWith(["A.1", "A.2", "A.3"], ["B.1"])), /đã duyệt gate/);
});

test("syncSteps bỏ bước chưa làm khỏi progress khi manifest không còn", () => {
  const progress = started(manifestWith(["A.1", "A.2"], ["B.1", "B.2"]));
  const { progress: synced, changes } = syncSteps(progress, manifestWith(["A.1", "A.2"], ["B.1"]));
  assert.deepEqual(synced.phases[1].steps.map((step) => step.id), ["B.1"]);
  assert.deepEqual(changes, [{ phase: "B", added: [], removed: ["B.2"] }]);
});
