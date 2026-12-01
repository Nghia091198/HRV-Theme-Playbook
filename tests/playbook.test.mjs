import { test } from "node:test";
import assert from "node:assert/strict";
import { ACTIONS, applyAction, buildAction, createProgress, manifestDocIssues, nextAction, validateProgress } from "../scripts/lib/playbook.mjs";

const manifest = {
  version: 1,
  phases: [
    {
      id: "00-brief", title: "Brief", doc: "p/00.md", reads: ["a.md", "b.md"],
      steps: [{ id: "00.1", title: "Hỏi" }, { id: "00.2", title: "Duyệt mẫu", approval: true }],
      gate: "Duyệt brief",
    },
    {
      id: "05-build", title: "Dựng", doc: "p/05.md", reads: ["c.md"],
      steps: [{ id: "05.1", title: "Danh sách unit" }, { id: "05.2", title: "Hoàn tất unit" }],
      unitSteps: [{ id: "U.1", title: "Code" }, { id: "U.2", title: "Kiểm tra" }],
      gate: "Duyệt trang",
    },
  ],
};

const at = "2026-12-01T00:00:00Z";
const run = (progress, ...actions) => actions.reduce((state, action) => applyAction(state, manifest, { at, ...action }), progress);
const fresh = () => createProgress(manifest, { theme: "demo", createdAt: at });
const finishBrief = (progress) => run(progress,
  { type: ACTIONS.read, phase: "00-brief", doc: "a.md" },
  { type: ACTIONS.read, phase: "00-brief", doc: "b.md" },
  { type: ACTIONS.done, phase: "00-brief", step: "00.1", evidence: "brief.md" },
  { type: ACTIONS.done, phase: "00-brief", step: "00.2", evidence: "chọn mẫu A", quote: "ok mẫu A" },
  { type: ACTIONS.approveGate, phase: "00-brief", quote: "duyệt brief" },
);

test("không làm bước khi chưa đọc đủ tài liệu bắt buộc", () => {
  const progress = run(fresh(), { type: ACTIONS.read, phase: "00-brief", doc: "a.md" });
  assert.throws(() => run(progress, { type: ACTIONS.done, phase: "00-brief", step: "00.1", evidence: "x" }), /Chưa đọc đủ.*b\.md/);
});

test("không làm sai thứ tự và phải có bằng chứng", () => {
  const progress = run(fresh(), { type: ACTIONS.read, phase: "00-brief", doc: "a.md" }, { type: ACTIONS.read, phase: "00-brief", doc: "b.md" });
  assert.throws(() => run(progress, { type: ACTIONS.done, phase: "00-brief", step: "00.2", evidence: "x", quote: "ok" }), /Phải xong 00\.1/);
  assert.throws(() => run(progress, { type: ACTIONS.done, phase: "00-brief", step: "00.1" }), /bằng chứng/);
});

test("bước duyệt cần lời user; bỏ bước cần lý do và lời user", () => {
  const progress = run(fresh(),
    { type: ACTIONS.read, phase: "00-brief", doc: "a.md" },
    { type: ACTIONS.read, phase: "00-brief", doc: "b.md" },
    { type: ACTIONS.done, phase: "00-brief", step: "00.1", evidence: "brief.md" },
  );
  assert.throws(() => run(progress, { type: ACTIONS.done, phase: "00-brief", step: "00.2", evidence: "x" }), /bước user duyệt/);
  assert.throws(() => run(progress, { type: ACTIONS.skip, phase: "00-brief", step: "00.2", reason: "không cần" }), /lời user cho phép/);
  const skipped = run(progress, { type: ACTIONS.skip, phase: "00-brief", step: "00.2", reason: "không cần", quote: "bỏ qua đi" });
  assert.equal(skipped.phases[0].steps[1].status, "skipped");
});

test("không sang giai đoạn sau khi gate trước chưa duyệt; gate cần đủ bước và lời user", () => {
  assert.throws(() => run(fresh(), { type: ACTIONS.read, phase: "05-build", doc: "c.md" }), /chưa được user duyệt gate/);
  const progress = run(fresh(), { type: ACTIONS.read, phase: "00-brief", doc: "a.md" }, { type: ACTIONS.read, phase: "00-brief", doc: "b.md" });
  assert.throws(() => run(progress, { type: ACTIONS.approveGate, phase: "00-brief", quote: "ok" }), /Chưa xong bước 00\.1/);
  assert.equal(finishBrief(fresh()).phases[0].gate.approved, true);
});

test("unit: cần danh sách trước, làm tuần tự từng unit, 05.2 chỉ xong khi mọi unit xong", () => {
  let progress = run(finishBrief(fresh()), { type: ACTIONS.read, phase: "05-build", doc: "c.md" });
  assert.throws(() => run(progress, { type: ACTIONS.done, phase: "05-build", step: "05.1", evidence: "x" }), /thêm ít nhất một unit/);
  progress = run(progress,
    { type: ACTIONS.addUnit, phase: "05-build", unit: "home-slider" },
    { type: ACTIONS.addUnit, phase: "05-build", unit: "footer" },
  );
  assert.throws(() => run(progress, { type: ACTIONS.done, phase: "05-build", unit: "home-slider", step: "U.1", evidence: "x" }), /Phải xong 05\.1/);
  progress = run(progress, { type: ACTIONS.done, phase: "05-build", step: "05.1", evidence: "design/sections.md" });
  assert.throws(() => run(progress, { type: ACTIONS.done, phase: "05-build", unit: "footer", step: "U.1", evidence: "x" }), /Phải xong unit "home-slider"/);
  progress = run(progress, { type: ACTIONS.done, phase: "05-build", unit: "home-slider", step: "U.1", evidence: "x" });
  assert.throws(() => run(progress, { type: ACTIONS.done, phase: "05-build", step: "05.2", evidence: "x" }), /còn unit chưa xong/);
  assert.deepEqual(nextAction(progress, manifest), {
    phase: "05-build", phaseTitle: "Dựng", doc: "p/05.md", action: ACTIONS.done, unit: "home-slider", step: "U.2", message: 'Unit "home-slider": U.2 Kiểm tra.',
  });
});

test("validateProgress bắt các sửa tay sai luật", () => {
  const progress = fresh();
  progress.phases[0].steps[1] = { ...progress.phases[0].steps[1], status: "done", evidence: "" };
  progress.phases[1].gate = { approved: true, quote: "", at };
  const violations = validateProgress(progress, manifest);
  assert.ok(violations.some((item) => item.includes("sai thứ tự")));
  assert.ok(violations.some((item) => item.includes("thiếu bằng chứng")));
  assert.ok(violations.some((item) => item.includes("chưa đọc đủ")));
  assert.ok(violations.some((item) => item.includes("05-build đã bắt đầu khi gate 00-brief chưa duyệt")));
  assert.ok(violations.some((item) => item.includes("05-build: gate đã duyệt khi còn bước chưa xong")));
  assert.deepEqual(validateProgress(finishBrief(fresh()), manifest), []);
});

test("nextAction chỉ việc tiếp theo và dừng ở gate", () => {
  assert.equal(nextAction(fresh(), manifest).action, ACTIONS.read);
  const progress = run(fresh(),
    { type: ACTIONS.read, phase: "00-brief", doc: "a.md" },
    { type: ACTIONS.read, phase: "00-brief", doc: "b.md" },
    { type: ACTIONS.done, phase: "00-brief", step: "00.1", evidence: "brief.md" },
    { type: ACTIONS.done, phase: "00-brief", step: "00.2", evidence: "x", quote: "ok" },
  );
  assert.equal(nextAction(progress, manifest).action, ACTIONS.approveGate);
});

test("manifestDocIssues báo file giai đoạn thiếu mục cho bước", () => {
  const docs = { "p/00.md": "### 00.1 Hỏi\n### 00.2 Duyệt", "p/05.md": "### 05.1 x\n### 05.2 y\n#### U.1 Code" };
  const issues = manifestDocIssues(manifest, (doc) => docs[doc] ?? null);
  assert.deepEqual(issues, ["p/05.md thiếu mục cho bước U.2."]);
});

test("buildAction đọc lời user có dấu và dấu cách từ file input", () => {
  const input = { action: ACTIONS.approveGate, phase: "00-brief", quote: "duyệt nhé, sang bước sau" };
  const action = buildAction({ input, at });
  assert.equal(action.type, ACTIONS.approveGate);
  assert.equal(action.quote, "duyệt nhé, sang bước sau");
  assert.equal(action.evidence, "");
});

test("buildAction: tham số dòng lệnh thắng file input; field không phải chuỗi bị từ chối", () => {
  const action = buildAction({ cliValues: { phase: "05-build" }, input: { action: ACTIONS.read, phase: "00-brief", doc: "c.md" }, at });
  assert.equal(action.phase, "05-build");
  assert.equal(action.doc, "c.md");
  assert.throws(() => buildAction({ input: { action: ACTIONS.done, evidence: 42 }, at }), /"evidence" phải là chuỗi/);
  assert.throws(() => buildAction({ input: ["x"], at }), /object JSON/);
});

test("buildAction + applyAction ghi được gate bằng lời user từ file input", () => {
  const ready = run(fresh(),
    { type: ACTIONS.read, phase: "00-brief", doc: "a.md" },
    { type: ACTIONS.read, phase: "00-brief", doc: "b.md" },
    { type: ACTIONS.done, phase: "00-brief", step: "00.1", evidence: "brief.md" },
    { type: ACTIONS.done, phase: "00-brief", step: "00.2", evidence: "x", quote: "ok" },
  );
  const action = buildAction({ input: { action: ACTIONS.approveGate, phase: "00-brief", quote: "duyệt nhé" }, at });
  const approved = applyAction(ready, manifest, action);
  assert.deepEqual(approved.phases[0].gate, { approved: true, quote: "duyệt nhé", at });
});

const briefDone = () => run(fresh(),
  { type: ACTIONS.read, phase: "00-brief", doc: "a.md" },
  { type: ACTIONS.read, phase: "00-brief", doc: "b.md" },
  { type: ACTIONS.done, phase: "00-brief", step: "00.1", evidence: "brief.md" },
  { type: ACTIONS.done, phase: "00-brief", step: "00.2", evidence: "mẫu A", quote: "ok mẫu A" },
);

test("reopen đưa bước và mọi bước sau về pending, lưu lý do và lời user", () => {
  const reopened = run(briefDone(), { type: ACTIONS.reopen, phase: "00-brief", step: "00.1", reason: "đổi màu", quote: "chốt nhé" });
  const [first, second] = reopened.phases[0].steps;
  assert.equal(first.status, "pending");
  assert.equal(second.status, "pending");
  assert.equal(second.approval, "");
  assert.deepEqual(reopened.phases[0].reopens, [{ unit: undefined, steps: ["00.1", "00.2"], reason: "đổi màu", quote: "chốt nhé", at }]);
  assert.equal(nextAction(reopened, manifest).step, "00.1");
  assert.deepEqual(validateProgress(reopened, manifest), []);
  const redone = run(reopened, { type: ACTIONS.done, phase: "00-brief", step: "00.1", evidence: "brief.md bản mới" });
  assert.equal(redone.phases[0].steps[0].evidence, "brief.md bản mới");
});

test("reopen cần lý do và lời user, chỉ mở bước đã xong, không mở giai đoạn đã duyệt gate", () => {
  assert.throws(() => run(briefDone(), { type: ACTIONS.reopen, phase: "00-brief", step: "00.2", reason: "đổi" }), /lời user/);
  const partial = run(fresh(),
    { type: ACTIONS.read, phase: "00-brief", doc: "a.md" },
    { type: ACTIONS.read, phase: "00-brief", doc: "b.md" },
  );
  assert.throws(() => run(partial, { type: ACTIONS.reopen, phase: "00-brief", step: "00.1", reason: "x", quote: "y" }), /chưa xong/);
  assert.throws(() => run(finishBrief(fresh()), { type: ACTIONS.reopen, phase: "00-brief", step: "00.1", reason: "x", quote: "y" }), /đã duyệt gate/);
});
