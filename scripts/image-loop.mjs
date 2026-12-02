import { spawnSync } from "node:child_process";
import { appendFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";

const arg = (name) => process.argv.find((item) => item.startsWith(`--${name}=`))?.slice(name.length + 3) || "";
const configPath = arg("config");
if (!configPath) {
  console.error("Dùng: node scripts/image-loop.mjs --config=<loop.json> [--max=N] [--only=ITEM/SCENE,…] [--dry]");
  process.exit(1);
}
const config = JSON.parse(readFileSync(configPath, "utf8"));
const root = config.root;
const manifestPath = join(root, "manifest.json");
const logPath = resolve(dirname(configPath), config.log || "image-loop.log");
const sharp = createRequire(import.meta.url)(config.sharp);
const apiBase = config.api || "http://127.0.0.1:20128";
const qcModel = config.qcModel || "cx/gpt-6-sol";
const maxImages = Number(arg("max") || config.maxImages || 999);
const only = new Set((arg("only") || "").split(",").filter(Boolean));
const dry = process.argv.includes("--dry");
const PENDING = new Set(["PLANNED", "SUPERSEDED"]);

const HARD_FAILS = [
  "collage, split panels or more than one frame",
  "wrong product, or packaging shape/colour/band/ribbon differs from the reference",
  "wrong number of items in a box or basket for the variant",
  "any text, letters, numbers, logo, label writing or fake stamp anywhere",
  "fake-looking food: plastic nuts, paper-like tea leaves, waxy pastry, painted steam",
  "any person, hand, finger, face or body part",
  "bizarre objects, floating objects, two shadow directions",
  "near-duplicate of an approved image of the same product (must differ in at least 3 of: backdrop, surface, angle, key prop, location, time)",
];

const log = (entry) => {
  const line = JSON.stringify({ time: new Date().toISOString(), ...entry });
  appendFileSync(logPath, line + "\n");
  console.log(line);
};

const readManifest = () => JSON.parse(readFileSync(manifestPath, "utf8"));
const attemptNumber = (scene) => scene.attempts.length + 1;
const rawPath = (item, sid, number) => join(root, "raw", item, `${sid}-new-try${number}.png`);

function python(args, env = {}) {
  const result = spawnSync(config.python || "python", args, {
    cwd: root, encoding: "utf8", env: { ...process.env, PYTHONIOENCODING: "utf-8", ...env },
  });
  return { ok: result.status === 0, out: `${result.stdout || ""}${result.stderr || ""}`.trim() };
}

function candidates(manifest, blocked) {
  return Object.entries(manifest.scenes)
    .filter(([key, scene]) => PENDING.has(scene.qc_status) && attemptNumber(scene) <= 3 && !blocked.has(key))
    .filter(([key]) => !only.size || only.has(key))
    .sort(([, a], [, b]) => Number(b.role === "hero") - Number(a.role === "hero"));
}

async function toJpegDataUrl(file, size) {
  const buffer = await sharp(file).resize(size, size, { fit: "inside" }).jpeg({ quality: 80 }).toBuffer();
  return `data:image/jpeg;base64,${buffer.toString("base64")}`;
}

async function approvedSheet(manifest, item, exceptKey) {
  const files = Object.entries(manifest.scenes)
    .filter(([key, scene]) => key !== exceptKey && scene.item_key === item && scene.qc_status === "APPROVED" && scene.path && existsSync(scene.path))
    .map(([, scene]) => scene.path)
    .slice(0, 8);
  if (!files.length) return null;
  const cell = { width: 200, height: 250 };
  const columns = Math.min(4, files.length);
  const rows = Math.ceil(files.length / columns);
  const tiles = await Promise.all(files.map(async (file, index) => ({
    input: await sharp(file).resize(cell.width, cell.height, { fit: "cover" }).toBuffer(),
    left: (index % columns) * cell.width,
    top: Math.floor(index / columns) * cell.height,
  })));
  const sheet = await sharp({ create: { width: columns * cell.width, height: rows * cell.height, channels: 3, background: "#ffffff" } })
    .composite(tiles).jpeg({ quality: 78 }).toBuffer();
  return `data:image/jpeg;base64,${sheet.toString("base64")}`;
}

async function judge(manifest, key, scene, raw) {
  const meta = JSON.parse(readFileSync(raw.replace(/\.png$/, ".json"), "utf8"));
  const signature = manifest.scene_signatures?.[scene.item_key] || {};
  const content = [{
    type: "text",
    text: [
      "You are a strict ecommerce photo QC reviewer for a Vietnamese premium gift shop. Judge ONLY what is visible.",
      `Scene ${key} (role: ${scene.role}). The image was generated from this brief:\n${meta.prompt}`,
      `Scene signature for this product (each scene must follow its own column): ${JSON.stringify(signature)}`,
      `Hard-fail rules (any one = REJECTED):\n- ${HARD_FAILS.join("\n- ")}`,
      "Minor issues (flat light, ordinary composition) are acceptable if the image is clean, realistic and on-brief.",
      "Image 1 = candidate. Image 2 (if present) = packaging reference that must be matched. Image 3 (if present) = already-approved images of the same product, for the duplicate check.",
      'Reply with JSON only: {"verdict":"APPROVED"|"REJECTED","hard_fail":["…"],"notes":"short reason in Vietnamese","fix":"one English sentence telling the image model exactly what to change, empty if approved","ledger":{"backdrop":"","surface":"","angle":"","key_prop":"","location":"","time":""}}',
    ].join("\n\n"),
  }, { type: "image_url", image_url: { url: await toJpegDataUrl(raw, 768) } }];
  const referencePath = meta.reference?.path;
  if (referencePath && existsSync(referencePath)) content.push({ type: "image_url", image_url: { url: await toJpegDataUrl(referencePath, 384) } });
  const sheet = await approvedSheet(manifest, scene.item_key, key);
  if (sheet) content.push({ type: "image_url", image_url: { url: sheet } });

  const response = await fetch(new URL("/v1/chat/completions", apiBase), {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.NINEROUTER_API_KEY?.trim() || ""}` },
    body: JSON.stringify({ model: qcModel, messages: [{ role: "user", content }], max_tokens: 600 }),
    signal: AbortSignal.timeout(180_000),
  });
  if (!response.ok) throw new Error(`QC HTTP ${response.status}: ${(await response.text()).slice(0, 200)}`);
  const data = await response.json();
  const text = String(data.choices?.[0]?.message?.content ?? "").replace(/^```(?:json)?\s*|\s*```$/g, "").trim();
  const result = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
  if (!["APPROVED", "REJECTED"].includes(result.verdict)) throw new Error(`QC verdict không hợp lệ: ${text.slice(0, 160)}`);
  return { ...result, usage: data.usage || null };
}

const clean = (value) => String(value || "").replace(/\s+/g, " ").trim();

async function main() {
  if (!process.env.NINEROUTER_API_KEY && !dry) throw new Error("Thiếu NINEROUTER_API_KEY");
  const blocked = new Set();
  const hints = existsSync(join(root, "qc-hints.json")) ? JSON.parse(readFileSync(join(root, "qc-hints.json"), "utf8")) : {};
  let generated = 0;
  const totals = { prompt_tokens: 0, completion_tokens: 0, qc_calls: 0 };
  log({ event: "start", qcModel, maxImages, only: [...only] });

  while (generated < maxImages) {
    const manifest = readManifest();
    const next = candidates(manifest, blocked)[0];
    if (!next) break;
    const [key, scene] = next;
    const [item, sid] = key.split("/");
    const number = attemptNumber(scene);
    const raw = rawPath(item, sid, number);

    if (dry) {
      log({ event: "dry", key, attempt: number, rawExists: existsSync(raw) });
      blocked.add(key);
      continue;
    }

    if (!existsSync(raw)) {
      const generation = python([join(root, config.promptsScript), "generate", item, sid], hints[key] ? { FOX_QC_HINT: hints[key] } : {});
      if (!generation.ok) {
        const reason = generation.out.split("\n").pop();
        log({ event: "skip", key, reason: reason.slice(0, 200) });
        blocked.add(key);
        continue;
      }
      generated += 1;
    }

    let verdict;
    try {
      verdict = await judge(manifest, key, scene, raw);
    } catch (error) {
      log({ event: "qc-error", key, error: String(error.message).slice(0, 200) });
      blocked.add(key);
      continue;
    }
    totals.qc_calls += 1;
    totals.prompt_tokens += verdict.usage?.prompt_tokens || 0;
    totals.completion_tokens += verdict.usage?.completion_tokens || 0;

    const note = clean([verdict.notes, ...(verdict.hard_fail || [])].join("; ")) || "QC tự động";
    if (verdict.verdict === "APPROVED") {
      const ledger = verdict.ledger || {};
      const fields = ["backdrop", "surface", "angle", "key_prop", "location", "time"].map((field) => clean(ledger[field]) || "-");
      python([join(root, config.resumeScript), "ledger", item, sid, ...fields]);
      delete hints[key];
      blocked.clear();
    } else if (verdict.fix) {
      hints[key] = clean(verdict.fix);
    }
    writeFileSync(join(root, "qc-hints.json"), JSON.stringify(hints, null, 2));
    const ingest = python([join(root, config.resumeScript), "ingest", item, sid, verdict.verdict, `[auto-QC ${qcModel}] ${note}`]);
    log({ event: "qc", key, attempt: number, verdict: verdict.verdict, note, usage: verdict.usage, ingest: ingest.ok ? "ok" : ingest.out.slice(-200) });
    if (!ingest.ok) blocked.add(key);
  }

  const manifest = readManifest();
  const count = (status) => Object.values(manifest.scenes).filter((scene) => scene.qc_status === status).length;
  log({ event: "done", generated, ...totals, approved: count("APPROVED"), pending: count("PLANNED") + count("SUPERSEDED"), rejected: count("REJECTED"), blocked: [...blocked] });
}

main().catch((error) => {
  log({ event: "fatal", error: String(error.message).slice(0, 300) });
  process.exit(1);
});
