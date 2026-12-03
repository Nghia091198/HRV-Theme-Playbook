import { spawnSync } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";

const arg = (name) => process.argv.find((item) => item.startsWith(`--${name}=`))?.slice(name.length + 3) || "";
const argList = (name) => process.argv.filter((item) => item.startsWith(`--${name}=`)).map((item) => item.slice(name.length + 3));
const configPath = arg("config");
if (!configPath) {
  console.error("Dùng: node scripts/banner-loop.mjs --config=<banner.json> [--only=ID] [--max=N] [--approve=ID.N] [--reexport=ID] [--dry]");
  process.exit(1);
}
const configDir = dirname(resolve(configPath));
const config = JSON.parse(readFileSync(configPath, "utf8"));
const spec = JSON.parse(readFileSync(resolve(configDir, config.spec), "utf8"));
const sharp = createRequire(import.meta.url)(config.sharp);
const apiBase = config.api || "http://127.0.0.1:20128";
const qcModel = config.qcModel || "cx/gpt-6-sol";
const root = config.root;
const statePath = join(root, "state.json");
const logPath = resolve(configDir, config.log || "banner-loop.events.log");
const only = new Set(argList("only"));
const maxImages = Number(arg("max") || 999);
const dry = process.argv.includes("--dry");
const MAX_ATTEMPTS = 3;
const MIN_QUALITY = 60;

const HARD_FAILS = [
  "any text, letters, numbers, logo, label writing, fake stamp or watermark anywhere",
  "any person, hand, finger, face or body part",
  "collage, split panels, borders or more than one frame",
  "Christmas items: Christmas tree, pine branches, ornaments, snow, Santa, dried-orange-and-cinnamon decor",
  "fake-looking food or CGI render look, plastic textures, warped objects, floating objects, two shadow directions",
  "the main subject is cut off or squeezed by the SLOT CROP shown (the candidate is already cropped to the slot)",
  "packaging clearly differs from the PACKAGING REFERENCE in shape, colour, band or ribbon (only when a reference is shown)",
  "cluttered or busy where the brief asks for calm negative space",
];

const log = (entry) => {
  const line = JSON.stringify({ time: new Date().toISOString(), ...entry });
  appendFileSync(logPath, line + "\n");
  console.log(line);
};
const readState = () => (existsSync(statePath) ? JSON.parse(readFileSync(statePath, "utf8")) : {});
const writeState = (state) => {
  mkdirSync(root, { recursive: true });
  writeFileSync(statePath, JSON.stringify(state, null, 2) + "\n");
};
const rawPath = (id, number) => join(root, "raw", `${id}-try${number}.png`);
const brandWorld = JSON.parse(readFileSync(config.brandSpec, "utf8")).brand_world;

function buildPrompt(item, hint) {
  const lines = [
    `Single photograph for a website banner slot, final crop ${item.w}x${item.h} (${(item.w / item.h).toFixed(2)}:1). One scene, one image, no borders.`,
    item.prompt,
    item.layout ? `Layout: ${item.layout}` : "",
    "Real photography: natural textures, visible paper and linen fibres, one physically plausible soft shadow, natural colour, soft contrast, slightly lifted shadows.",
    "",
    brandWorld,
    "",
    config.avoid,
  ];
  if (hint) lines.push(`\nThe previous attempt was rejected because: ${hint} Fix exactly that while keeping everything else specified above.`);
  return lines.filter((line) => line !== undefined).join("\n") + "\n";
}

function generate(item, number, hint) {
  const promptFile = join(root, "prompts", `${item.id}-try${number}.txt`);
  mkdirSync(dirname(promptFile), { recursive: true });
  mkdirSync(join(root, "raw"), { recursive: true });
  writeFileSync(promptFile, buildPrompt(item, hint), "utf8");
  const args = [config.cli, "--model", item.model || "flare", "--prompt-file", promptFile, "--output", rawPath(item.id, number), "--retries", "1"];
  if (item.size) args.push("--size", item.size);
  if (item.reference) args.push("--reference", item.reference);
  const result = spawnSync(config.node || "node", args, { encoding: "utf8", env: process.env, timeout: 600_000 });
  return { ok: result.status === 0, out: `${result.stdout || ""}${result.stderr || ""}`.trim() };
}

function cropBox(meta, item) {
  const ratio = item.w / item.h;
  let width = meta.width;
  let height = Math.round(width / ratio);
  if (height > meta.height) {
    height = meta.height;
    width = Math.round(height * ratio);
  }
  const focusX = item.focus?.[0] ?? 0.5;
  const focusY = item.focus?.[1] ?? 0.5;
  const left = Math.min(Math.max(Math.round(meta.width * focusX - width / 2), 0), meta.width - width);
  const top = Math.min(Math.max(Math.round(meta.height * focusY - height / 2), 0), meta.height - height);
  return { left, top, width, height };
}

async function cropped(file, item, maxSide) {
  const meta = await sharp(file).metadata();
  const box = cropBox(meta, item);
  const scale = Math.min(1, maxSide / Math.max(box.width, box.height));
  return sharp(file).extract(box).resize(Math.round(box.width * scale), Math.round(box.height * scale));
}

async function dataUrl(pipeline) {
  const buffer = await pipeline.jpeg({ quality: 80 }).toBuffer();
  return `data:image/jpeg;base64,${buffer.toString("base64")}`;
}

async function judge(item, raw, prompt) {
  const content = [{
    type: "text",
    text: [
      "You are a strict art director reviewing a homepage banner photo for a Vietnamese premium gift shop. Judge ONLY what is visible.",
      `Slot ${item.id} (${item.setting}), shown ${item.w}x${item.h}. Role on the page: ${item.role}`,
      `Brief:\n${prompt}`,
      `Hard-fail rules (any one = REJECTED):\n- ${HARD_FAILS.join("\n- ")}`,
      "Minor issues are acceptable if the image is clean, realistic, on-brand and reads well at the slot size. Judge composition for the slot crop shown.",
      'Reply with JSON only: {"verdict":"APPROVED"|"REJECTED","hard_fail":["…"],"notes":"short reason in Vietnamese","fix":"one English sentence telling the image model exactly what to change, empty if approved"}',
    ].join("\n\n"),
  }, { type: "text", text: "CANDIDATE (already cropped to the slot):" }, { type: "image_url", image_url: { url: await dataUrl(await cropped(raw, item, 768)) } }];
  if (item.reference && existsSync(item.reference)) {
    content.push({ type: "text", text: "PACKAGING REFERENCE (match packaging only, not the scene):" }, { type: "image_url", image_url: { url: await dataUrl(sharp(item.reference).resize(384, 384, { fit: "inside" })) } });
  }
  const response = await fetch(new URL("/v1/chat/completions", apiBase), {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.NINEROUTER_API_KEY?.trim() || ""}` },
    body: JSON.stringify({ model: qcModel, messages: [{ role: "user", content }], max_tokens: 500 }),
    signal: AbortSignal.timeout(180_000),
  });
  if (!response.ok) throw new Error(`QC HTTP ${response.status}: ${(await response.text()).slice(0, 200)}`);
  const data = await response.json();
  const text = String(data.choices?.[0]?.message?.content ?? "").replace(/^```(?:json)?\s*|\s*```$/g, "").trim();
  const result = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
  if (!["APPROVED", "REJECTED"].includes(result.verdict)) throw new Error(`QC verdict không hợp lệ: ${text.slice(0, 160)}`);
  return { ...result, usage: data.usage || null };
}

async function exportSlot(source, item) {
  const maxBytes = item.kb * 1024;
  let smallest = null;
  for (let quality = 84; quality >= MIN_QUALITY; quality -= 3) {
    const buffer = await (await cropped(source, item, 100_000))
      .resize(item.w, item.h, { kernel: "lanczos3", fit: "fill" })
      .sharpen({ sigma: 0.45 })
      .jpeg({ quality, progressive: true, mozjpeg: true, chromaSubsampling: "4:2:0" })
      .toBuffer();
    smallest = { buffer, quality };
    if (buffer.length <= maxBytes) break;
  }
  const file = `${item.setting}.jpg`;
  mkdirSync(config.outDir, { recursive: true });
  writeFileSync(join(config.outDir, file), smallest.buffer);
  return { file, bytes: smallest.buffer.length, quality: smallest.quality, overBudget: smallest.buffer.length > maxBytes };
}

function writeUploadList(state) {
  const rows = spec
    .filter((item) => state[item.id]?.status === "APPROVED" && state[item.id].bytes)
    .map((item) => `| ${item.setting} | ${item.setting}.jpg | ${item.w}x${item.h} | ${Math.round(state[item.id].bytes / 1024)} KB | ${item.group || ""} |`);
  const text = ["# Ảnh trang chủ cần up", "", "Up từng file vào đúng ô cài đặt (Theme editor → nhóm tương ứng).", "", "| Ô cài đặt | File | Kích thước | Dung lượng | Nhóm |", "|---|---|---|---|---|", ...rows, ""].join("\n");
  writeFileSync(join(config.outDir, "DANH-SACH-UP.md"), text, "utf8");
}

async function publish(item, source, state) {
  const targets = [item, ...spec.filter((other) => other.from === item.id)];
  for (const target of targets) {
    const result = await exportSlot(source, target);
    state[target.id] = { ...(state[target.id] || {}), status: "APPROVED", source, ...result };
    log({ event: "export", id: target.id, setting: target.setting, ...result });
  }
  writeUploadList(state);
}

async function approveManual(entries, state) {
  for (const entry of entries) {
    const [id, number] = entry.split(".");
    const item = spec.find((candidate) => candidate.id === id);
    const raw = rawPath(id, Number(number));
    if (!item || !existsSync(raw)) throw new Error(`Không có ${id} lần ${number}`);
    await publish(item, raw, state);
    log({ event: "approve-manual", id, try: Number(number) });
  }
  writeState(state);
}

async function main() {
  const state = readState();
  const approveEntries = argList("approve");
  if (approveEntries.length) return approveManual(approveEntries, state);
  for (const id of argList("reexport")) {
    const item = spec.find((candidate) => candidate.id === id);
    if (!state[id]?.source) throw new Error(`${id} chưa duyệt`);
    await publish(item, state[id].source, state);
    writeState(state);
  }
  if (argList("reexport").length) return;
  if (!process.env.NINEROUTER_API_KEY && !dry) throw new Error("Thiếu NINEROUTER_API_KEY");
  const totals = { generated: 0, qc_calls: 0, prompt_tokens: 0, completion_tokens: 0 };
  log({ event: "start", items: spec.filter((item) => !item.from).length, qcModel });

  for (const item of spec) {
    if (item.from || (only.size && !only.has(item.id))) continue;
    const entry = state[item.id] || { status: "PLANNED", attempts: [] };
    state[item.id] = entry;
    while (entry.status !== "APPROVED" && entry.attempts.length < MAX_ATTEMPTS && totals.generated < maxImages) {
      const number = entry.attempts.length + 1;
      const raw = rawPath(item.id, number);
      if (dry) {
        log({ event: "dry", id: item.id, attempt: number, prompt: buildPrompt(item, entry.hint).slice(0, 200) });
        break;
      }
      if (!existsSync(raw)) {
        const generation = generate(item, number, entry.hint);
        if (!generation.ok) {
          log({ event: "gen-error", id: item.id, attempt: number, error: generation.out.split("\n").pop().slice(0, 200) });
          break;
        }
        totals.generated += 1;
      }
      let verdict;
      try {
        verdict = await judge(item, raw, readFileSync(join(root, "prompts", `${item.id}-try${number}.txt`), "utf8"));
      } catch (error) {
        log({ event: "qc-error", id: item.id, error: String(error.message).slice(0, 200) });
        break;
      }
      totals.qc_calls += 1;
      totals.prompt_tokens += verdict.usage?.prompt_tokens || 0;
      totals.completion_tokens += verdict.usage?.completion_tokens || 0;
      const note = [verdict.notes, ...(verdict.hard_fail || [])].join("; ").replace(/\s+/g, " ").trim();
      entry.attempts.push({ attempt: number, verdict: verdict.verdict, note });
      log({ event: "qc", id: item.id, attempt: number, verdict: verdict.verdict, note, usage: verdict.usage });
      if (verdict.verdict === "APPROVED") {
        delete entry.hint;
        entry.status = "APPROVED";
        await publish(item, raw, state);
      } else {
        entry.hint = String(verdict.fix || "").trim();
        if (entry.attempts.length >= MAX_ATTEMPTS) entry.status = "REJECTED";
      }
      writeState(state);
    }
    writeState(state);
  }
  const count = (status) => spec.filter((item) => state[item.id]?.status === status).length;
  log({ event: "done", ...totals, approved: count("APPROVED"), rejected: count("REJECTED"), total: spec.length });
}

main().catch((error) => {
  log({ event: "fatal", error: String(error.message).slice(0, 300) });
  process.exit(1);
});
