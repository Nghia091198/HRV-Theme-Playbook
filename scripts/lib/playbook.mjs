export const STEP_STATUS = Object.freeze({ pending: "pending", done: "done", skipped: "skipped" });

export const ACTIONS = Object.freeze({
  read: "read",
  done: "done",
  skip: "skip",
  addUnit: "add-unit",
  approveGate: "approve-gate",
  reopen: "reopen",
});

export const UNIT_LIST_STEP_SUFFIX = ".1";
export const UNIT_COMPLETION_STEP_SUFFIX = ".2";

export const ACTION_TEXT_FIELDS = Object.freeze(["phase", "doc", "step", "unit", "title", "evidence", "reason", "quote"]);
export const ACTION_TYPE_FIELD = "action";

export function buildAction({ cliValues = {}, input = {}, at }) {
  if (input === null || typeof input !== "object" || Array.isArray(input)) throw new Error("File input phải là một object JSON.");
  const pick = (field) => {
    const fromCli = cliValues[field];
    if (fromCli) return fromCli;
    const fromInput = input[field] ?? "";
    if (typeof fromInput !== "string") throw new Error(`File input: "${field}" phải là chuỗi.`);
    return fromInput;
  };
  const action = { type: pick(ACTION_TYPE_FIELD), at };
  for (const field of ACTION_TEXT_FIELDS) action[field] = pick(field);
  return action;
}

const isFinished = (step) => step.status === STEP_STATUS.done || step.status === STEP_STATUS.skipped;

function newStep(definition) {
  return { id: definition.id, title: definition.title, status: STEP_STATUS.pending, evidence: "", approval: "", skip: null, at: null };
}

export function createProgress(manifest, { theme, createdAt }) {
  return {
    version: manifest.version,
    theme,
    createdAt,
    phases: manifest.phases.map((phase) => ({
      id: phase.id,
      reads: Object.fromEntries(phase.reads.map((doc) => [doc, null])),
      steps: phase.steps.map(newStep),
      units: phase.unitSteps ? [] : undefined,
      gate: { approved: false, quote: "", at: null },
    })),
  };
}

function phaseContext(progress, manifest, phaseId) {
  const index = manifest.phases.findIndex((phase) => phase.id === phaseId);
  if (index < 0) throw new Error(`Không có giai đoạn "${phaseId}".`);
  return { index, definition: manifest.phases[index], state: progress.phases[index] };
}

function assertPhaseOpen(progress, manifest, index) {
  const previous = progress.phases[index - 1];
  if (previous && !previous.gate.approved) {
    throw new Error(`Giai đoạn ${manifest.phases[index - 1].id} chưa được user duyệt gate; chưa được làm ${manifest.phases[index].id}.`);
  }
  if (progress.phases[index].gate.approved) throw new Error(`Giai đoạn ${manifest.phases[index].id} đã duyệt gate, không sửa được nữa.`);
}

function missingReads(state) {
  return Object.entries(state.reads).filter(([, at]) => !at).map(([doc]) => doc);
}

function assertReadsComplete(state, phaseId) {
  const missing = missingReads(state);
  if (missing.length) throw new Error(`Chưa đọc đủ tài liệu bắt buộc của ${phaseId}: ${missing.join(", ")}.`);
}

function assertPreviousFinished(steps, index, label) {
  const blocker = steps.slice(0, index).find((step) => !isFinished(step));
  if (blocker) throw new Error(`Phải xong ${blocker.id} trước ${label}.`);
}

function unitsFinished(state) {
  return state.units.length > 0 && state.units.every((unit) => unit.steps.every(isFinished));
}

function locateStep(state, definition, stepId, unitId) {
  if (!unitId) {
    const index = state.steps.findIndex((step) => step.id === stepId);
    if (index < 0) throw new Error(`Giai đoạn ${definition.id} không có bước "${stepId}".`);
    return { steps: state.steps, index, label: stepId };
  }
  if (!state.units) throw new Error(`Giai đoạn ${definition.id} không có unit.`);
  const unitIndex = state.units.findIndex((unit) => unit.id === unitId);
  if (unitIndex < 0) throw new Error(`Không có unit "${unitId}".`);
  const listStep = state.steps.find((step) => step.id.endsWith(UNIT_LIST_STEP_SUFFIX));
  if (!isFinished(listStep)) throw new Error(`Phải xong ${listStep.id} (danh sách unit) trước khi làm unit.`);
  const blockingUnit = state.units.slice(0, unitIndex).find((unit) => !unit.steps.every(isFinished));
  if (blockingUnit) throw new Error(`Phải xong unit "${blockingUnit.id}" trước unit "${unitId}".`);
  const steps = state.units[unitIndex].steps;
  const index = steps.findIndex((step) => step.id === stepId);
  if (index < 0) throw new Error(`Unit "${unitId}" không có bước "${stepId}".`);
  return { steps, index, label: `${unitId} ${stepId}` };
}

function definitionOf(definition, stepId, unitId) {
  const list = unitId ? definition.unitSteps : definition.steps;
  return list.find((step) => step.id === stepId);
}

export function applyAction(progress, manifest, action) {
  const next = structuredClone(progress);
  const { index, definition, state } = phaseContext(next, manifest, action.phase);
  assertPhaseOpen(next, manifest, index);

  if (action.type === ACTIONS.read) {
    if (!(action.doc in state.reads)) throw new Error(`"${action.doc}" không nằm trong danh sách bắt buộc đọc của ${definition.id}.`);
    state.reads[action.doc] = action.at;
    return next;
  }

  assertReadsComplete(state, definition.id);

  if (action.type === ACTIONS.addUnit) {
    if (!state.units) throw new Error(`Giai đoạn ${definition.id} không có unit.`);
    const completion = state.steps.find((step) => step.id.endsWith(UNIT_COMPLETION_STEP_SUFFIX));
    if (isFinished(completion)) throw new Error("Đã chốt hoàn tất unit, không thêm unit mới.");
    if (!action.unit || state.units.some((unit) => unit.id === action.unit)) throw new Error(`Id unit "${action.unit}" trống hoặc bị trùng.`);
    state.units.push({ id: action.unit, title: action.title || action.unit, steps: definition.unitSteps.map(newStep) });
    return next;
  }

  if (action.type === ACTIONS.approveGate) {
    const unfinished = state.steps.find((step) => !isFinished(step));
    if (unfinished) throw new Error(`Chưa xong bước ${unfinished.id}; chưa được duyệt gate.`);
    if (!action.quote) throw new Error("Duyệt gate phải kèm nguyên văn lời user (--quote).");
    state.gate = { approved: true, quote: action.quote, at: action.at };
    return next;
  }

  const { steps, index: stepIndex, label } = locateStep(state, definition, action.step, action.unit);
  const step = steps[stepIndex];

  if (action.type === ACTIONS.reopen) {
    if (!isFinished(step)) throw new Error(`${label} chưa xong, không cần mở lại.`);
    if (!action.reason || !action.quote) throw new Error("Mở lại bước phải có lý do (--reason) và nguyên văn lời user (--quote).");
    const reopenedIds = steps.slice(stepIndex).filter(isFinished).map((item) => item.id);
    for (let index = stepIndex; index < steps.length; index += 1) steps[index] = newStep(steps[index]);
    state.reopens = [...(state.reopens ?? []), { unit: action.unit || undefined, steps: reopenedIds, reason: action.reason, quote: action.quote, at: action.at }];
    return next;
  }

  if (isFinished(step)) throw new Error(`${label} đã ${step.status}.`);
  assertPreviousFinished(steps, stepIndex, label);

  if (action.type === ACTIONS.skip) {
    if (!action.reason || !action.quote) throw new Error("Bỏ bước phải có lý do (--reason) và nguyên văn lời user cho phép (--quote).");
    Object.assign(step, { status: STEP_STATUS.skipped, skip: { reason: action.reason, quote: action.quote }, at: action.at });
    return next;
  }

  if (action.type === ACTIONS.done) {
    if (!action.evidence) throw new Error(`${label}: phải có bằng chứng (--evidence: file tạo ra, lệnh đã chạy và kết quả, commit…).`);
    if (definitionOf(definition, action.step, action.unit)?.approval && !action.quote) {
      throw new Error(`${label} là bước user duyệt: phải kèm nguyên văn lời user (--quote).`);
    }
    if (step.id.endsWith(UNIT_LIST_STEP_SUFFIX) && state.units && state.units.length === 0 && !action.unit) {
      throw new Error(`${label}: thêm ít nhất một unit (add-unit) trước khi chốt danh sách.`);
    }
    if (step.id.endsWith(UNIT_COMPLETION_STEP_SUFFIX) && state.units && !action.unit && !unitsFinished(state)) {
      throw new Error(`${label}: còn unit chưa xong.`);
    }
    Object.assign(step, { status: STEP_STATUS.done, evidence: action.evidence, approval: action.quote || "", at: action.at });
    return next;
  }

  throw new Error(`Hành động không hợp lệ: "${action.type}".`);
}

function stepViolations(steps, label) {
  const violations = [];
  steps.forEach((step, index) => {
    if (!isFinished(step)) return;
    const earlierPending = steps.slice(0, index).find((earlier) => !isFinished(earlier));
    if (earlierPending) violations.push(`${label}: ${step.id} đã ${step.status} trong khi ${earlierPending.id} chưa xong (sai thứ tự).`);
    if (step.status === STEP_STATUS.done && !step.evidence) violations.push(`${label}: ${step.id} thiếu bằng chứng.`);
    if (step.status === STEP_STATUS.skipped && !(step.skip?.reason && step.skip?.quote)) violations.push(`${label}: ${step.id} bị bỏ qua mà không có lý do và lời user cho phép.`);
  });
  return violations;
}

export function validateProgress(progress, manifest) {
  const violations = [];
  if (progress.phases.length !== manifest.phases.length) violations.push("Số giai đoạn trong progress.json khác manifest.");
  progress.phases.forEach((state, index) => {
    const definition = manifest.phases[index];
    if (!definition || state.id !== definition.id) {
      violations.push(`Giai đoạn thứ ${index + 1} là "${state.id}", manifest là "${definition?.id}".`);
      return;
    }
    const definedIds = definition.steps.map((step) => step.id).join(",");
    if (state.steps.map((step) => step.id).join(",") !== definedIds) violations.push(`${definition.id}: danh sách bước khác manifest.`);
    const started = state.steps.some(isFinished) || (state.units ?? []).length > 0 || state.gate.approved;
    const previous = progress.phases[index - 1];
    if (started && previous && !previous.gate.approved) violations.push(`${definition.id} đã bắt đầu khi gate ${previous.id} chưa duyệt.`);
    if (state.steps.some(isFinished) && missingReads(state).length) violations.push(`${definition.id}: có bước đã làm khi chưa đọc đủ ${missingReads(state).join(", ")}.`);
    violations.push(...stepViolations(state.steps, definition.id));
    (state.units ?? []).forEach((unit, unitIndex) => {
      violations.push(...stepViolations(unit.steps, `${definition.id}/${unit.id}`));
      const earlierOpen = state.units.slice(0, unitIndex).find((earlier) => !earlier.steps.every(isFinished));
      if (earlierOpen && unit.steps.some(isFinished)) violations.push(`${definition.id}: unit "${unit.id}" bắt đầu khi "${earlierOpen.id}" chưa xong.`);
    });
    if (state.gate.approved) {
      if (state.steps.some((step) => !isFinished(step))) violations.push(`${definition.id}: gate đã duyệt khi còn bước chưa xong.`);
      if (!state.gate.quote) violations.push(`${definition.id}: gate đã duyệt nhưng thiếu lời user.`);
    }
  });
  return violations;
}

export function nextAction(progress, manifest) {
  const index = progress.phases.findIndex((phase) => !phase.gate.approved);
  if (index < 0) return { done: true, message: "Mọi giai đoạn đã được user nghiệm thu." };
  const state = progress.phases[index];
  const definition = manifest.phases[index];
  const base = { phase: definition.id, phaseTitle: definition.title, doc: definition.doc };
  const missing = missingReads(state);
  if (missing.length) return { ...base, action: ACTIONS.read, docs: missing, message: `Đọc hết tài liệu bắt buộc: ${missing.join(", ")}.` };
  for (const step of state.steps) {
    if (isFinished(step)) continue;
    if (state.units && step.id.endsWith(UNIT_COMPLETION_STEP_SUFFIX)) {
      for (const unit of state.units) {
        const pending = unit.steps.find((unitStep) => !isFinished(unitStep));
        if (pending) return { ...base, action: ACTIONS.done, unit: unit.id, step: pending.id, message: `Unit "${unit.id}": ${pending.id} ${pending.title}.` };
      }
    }
    const approval = definition.steps.find((item) => item.id === step.id)?.approval;
    return { ...base, action: ACTIONS.done, step: step.id, approval: Boolean(approval), message: `${step.id} ${step.title}${approval ? " (cần lời duyệt của user)" : ""}.` };
  }
  return { ...base, action: ACTIONS.approveGate, message: `Dừng, chờ user duyệt gate: ${definition.gate}.` };
}

export function syncSteps(progress, manifest) {
  const next = structuredClone(progress);
  const changes = [];
  if (next.phases.length !== manifest.phases.length) throw new Error("Số giai đoạn khác manifest; đồng bộ bước không xử lý thêm / bớt giai đoạn.");
  manifest.phases.forEach((definition, index) => {
    const state = next.phases[index];
    if (state.id !== definition.id) throw new Error(`Giai đoạn thứ ${index + 1} là "${state.id}", manifest là "${definition.id}".`);
    const existing = new Map(state.steps.map((step) => [step.id, step]));
    const definedIds = new Set(definition.steps.map((step) => step.id));
    const dropped = state.steps.filter((step) => !definedIds.has(step.id));
    const droppedFinished = dropped.find(isFinished);
    if (droppedFinished) throw new Error(`${definition.id}: bước ${droppedFinished.id} đã ${droppedFinished.status} nhưng không còn trong manifest; không tự xoá.`);
    const added = definition.steps.filter((step) => !existing.has(step.id)).map((step) => step.id);
    if (added.length && state.gate.approved) throw new Error(`${definition.id} đã duyệt gate; không thêm bước ${added.join(", ")}.`);
    state.steps = definition.steps.map((step) => {
      const current = existing.get(step.id);
      return current ? { ...current, title: step.title } : newStep(step);
    });
    for (const doc of definition.reads) if (!(doc in state.reads)) state.reads[doc] = null;
    if (added.length || dropped.length) changes.push({ phase: definition.id, added, removed: dropped.map((step) => step.id) });
  });
  const violations = validateProgress(next, manifest);
  if (violations.length) throw new Error(`Đồng bộ làm progress sai luật: ${violations.join(" ")}`);
  return { progress: next, changes };
}

export function manifestDocIssues(manifest, readDoc) {
  const issues = [];
  for (const phase of manifest.phases) {
    const text = readDoc(phase.doc);
    if (text === null) {
      issues.push(`Thiếu file ${phase.doc}.`);
      continue;
    }
    for (const step of [...phase.steps, ...(phase.unitSteps ?? [])]) {
      if (!new RegExp(`^#{2,4}\\s+${step.id.replace(".", "\\.")}\\b`, "m").test(text)) issues.push(`${phase.doc} thiếu mục cho bước ${step.id}.`);
    }
  }
  return issues;
}
