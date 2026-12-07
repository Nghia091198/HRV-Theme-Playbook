import { RESULT_STATUS } from "./agent-job.mjs";

export const DEFAULT_PORT = 4321;
export const POLL_SECONDS = 5;
export const LOG_TAIL_LINES = 3;

export const LANES = Object.freeze({
  claude: Object.freeze({ title: "Claude · điều phối", note: "review, merge, gate, file dùng chung" }),
  kiro: Object.freeze({ title: "Kiro · code", note: "unit section / trang" }),
  codex: Object.freeze({ title: "Codex · nội dung", note: "ảnh, sản phẩm, bài viết" }),
});

export const JOB_STATES = Object.freeze({
  queued: "chờ chạy",
  running: "đang chạy",
  review: "chờ Claude review",
  guardFailed: "sai phạm vi file",
  blocked: "worker báo chặn",
  stopped: "dừng không kết quả",
  merged: "đã merge",
});

export const STATE_TONE = Object.freeze({
  [JOB_STATES.queued]: "idle",
  [JOB_STATES.running]: "active",
  [JOB_STATES.review]: "attention",
  [JOB_STATES.guardFailed]: "danger",
  [JOB_STATES.blocked]: "danger",
  [JOB_STATES.stopped]: "danger",
  [JOB_STATES.merged]: "ok",
});

export const QUEUE_TYPES = Object.freeze({ review: "review & merge", fix: "giao lại / xử lý", gate: "chờ user duyệt", approval: "bước cần user duyệt" });

export function deriveJobState({ merged, hasWorktree, running, resultStatus, scopeOk }) {
  if (merged) return JOB_STATES.merged;
  if (!hasWorktree) return JOB_STATES.queued;
  if (running) return JOB_STATES.running;
  if (resultStatus === RESULT_STATUS.blocked) return JOB_STATES.blocked;
  if (scopeOk === false) return JOB_STATES.guardFailed;
  if (resultStatus === RESULT_STATUS.done) return JOB_STATES.review;
  return JOB_STATES.stopped;
}

export function phaseSummary(progress) {
  return progress.phases.map((phase) => {
    const unitSteps = (phase.units || []).flatMap((unit) => unit.steps);
    const steps = [...phase.steps, ...unitSteps];
    const finished = steps.filter((step) => step.status !== "pending").length;
    const units = phase.units ? { total: phase.units.length, done: phase.units.filter((unit) => unit.steps.every((step) => step.status !== "pending")).length } : null;
    return { id: phase.id, finished, total: steps.length, gateApproved: Boolean(phase.gate?.approved), units };
  });
}

export function orchestratorQueue(themes, jobs) {
  const queue = [];
  for (const job of jobs) {
    if (job.state === JOB_STATES.review) queue.push({ type: QUEUE_TYPES.review, theme: job.theme, title: job.id, detail: `${job.filesChanged} file · ${job.agent}` });
    if ([JOB_STATES.guardFailed, JOB_STATES.blocked, JOB_STATES.stopped].includes(job.state)) queue.push({ type: QUEUE_TYPES.fix, theme: job.theme, title: job.id, detail: job.state });
  }
  for (const theme of themes) {
    const next = theme.next || {};
    if (next.action === "approve-gate") queue.push({ type: QUEUE_TYPES.gate, theme: theme.slug, title: next.phase, detail: next.message });
    else if (next.approval) queue.push({ type: QUEUE_TYPES.approval, theme: theme.slug, title: `${next.phase} · ${next.step}`, detail: next.message });
  }
  return queue;
}

export function elapsedLabel(fromIso, toIso) {
  if (!fromIso) return "";
  const seconds = Math.max(0, Math.round((new Date(toIso) - new Date(fromIso)) / 1000));
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  return `${Math.floor(seconds / 3600)}h${String(Math.floor((seconds % 3600) / 60)).padStart(2, "0")}`;
}
