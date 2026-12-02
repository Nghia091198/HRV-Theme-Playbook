import { createHash } from "node:crypto";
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
  "near-duplicate of an image on the duplicate check sheet (see below)",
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

const groupOf = (item) => (["HQ", "GIO"].includes(item.split("-")[0]) ? "BOX" : item.split("-")[0]);

async function approvedSheet(manifest, key, scene) {
  const isHero = scene.role === "hero";
  const files = Object.entries(manifest.scenes)
    .filter(([otherKey, other]) => otherKey !== key && other.qc_status === "APPROVED" && other.path && existsSync(other.path))
    .filter(([, other]) => (isHero
      ? other.role === "hero" && other.item_key !== scene.item_key && groupOf(other.item_key) === groupOf(scene.item_key)
      : other.item_key === scene.item_key && other.role !== scene.role))
    .map(([, other]) => other.path)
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
      "Minor issues (flat light, ordinary composition) are acceptable if the image is clean, realistic and on-brief. Texture/macro scenes are meant to be tightly cropped: never reject them for margins. A lid that is shallower than its box body is normal.",
      "Each image below is preceded by a label saying what it is. Only an image labelled PACKAGING REFERENCE defines the packaging to match; if there is none, judge packaging against the brief only.",
      "The DUPLICATE CHECK SHEET (if any) " + (scene.role === "hero" ? "shows approved hero photos of OTHER products in the same group; it is NOT a packaging reference. The candidate must not look like the same set-up (differ in at least 3 of backdrop, surface, angle, key prop, location, time)." : "shows approved photos of OTHER scene types of this same product; the candidate must not repeat their composition.") + " Variants of the same product in the same scene role (e.g. 4-item and 6-item box heroes) intentionally share one signature and are never compared with each other.",
      'Reply with JSON only: {"verdict":"APPROVED"|"REJECTED","hard_fail":["…"],"notes":"short reason in Vietnamese","fix":"one English sentence telling the image model exactly what to change, empty if approved","ledger":{"backdrop":"","surface":"","angle":"","key_prop":"","location":"","time":""}}',
    ].join("\n\n"),
  }, { type: "text", text: "CANDIDATE (the image to judge):" }, { type: "image_url", image_url: { url: await toJpegDataUrl(raw, 768) } }];
  const referencePath = meta.reference?.path;
  if (referencePath && existsSync(referencePath)) {
    content.push({ type: "text", text: "PACKAGING REFERENCE (match packaging only, not the scene):" }, { type: "image_url", image_url: { url: await toJpegDataUrl(referencePath, 384) } });
  }
  const sheet = await approvedSheet(manifest, key, scene);
  if (sheet) content.push({ type: "text", text: "DUPLICATE CHECK SHEET (not a reference):" }, { type: "image_url", image_url: { url: sheet } });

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

function resetAuto(keys) {
  const manifest = readManifest();
  for (const key of keys) {
    const scene = manifest.scenes[key];
    if (!scene) throw new Error(`Không có cảnh ${key}`);
    const keep = scene.attempts.filter((attempt) => !String(attempt.qc_notes || "").startsWith("[auto-QC"));
    const removed = scene.attempts.length - keep.length;
    scene.attempts = keep;
    if (scene.qc_status !== "APPROVED") {
      scene.qc_status = "PLANNED";
      scene.qc_notes = `Khôi phục ${removed} lần auto-QC chấm sai; ảnh đã tạo được chấm lại.`;
    }
    log({ event: "reset", key, removed });
  }
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n");
  const hintsPath = join(root, "qc-hints.json");
  if (existsSync(hintsPath)) {
    const hints = JSON.parse(readFileSync(hintsPath, "utf8"));
    keys.forEach((key) => delete hints[key]);
    writeFileSync(hintsPath, JSON.stringify(hints, null, 2));
  }
}

async function exportApproved(raw, dest) {
  const meta = await sharp(raw).metadata();
  const width = Math.min(meta.width, Math.floor(meta.height * 0.8));
  const height = Math.floor(width * 1.25);
  const left = Math.floor((meta.width - width) / 2);
  const top = Math.floor((meta.height - height) / 2);
  for (const quality of [86, 84, 82, 80, 78, 76]) {
    const buffer = await sharp(raw).extract({ left, top, width, height })
      .resize(1120, 1400, { kernel: "lanczos3", withoutEnlargement: true }).sharpen({ sigma: 0.5 })
      .jpeg({ quality, progressive: true, mozjpeg: true, chromaSubsampling: "4:2:0" }).toBuffer();
    if (buffer.length <= 512000) {
      writeFileSync(dest, buffer);
      return { source_width: meta.width, source_height: meta.height, jpeg_quality: quality, bytes: buffer.length };
    }
  }
  throw new Error("JPEG vượt 512000 byte ở chất lượng 76");
}

const sha256 = (file) => createHash("sha256").update(readFileSync(file)).digest("hex");

async function approveManual(entries) {
  const manifest = readManifest();
  const productsPath = join(root, "products.json");
  for (const entry of entries) {
    const [item, sid, tryNumber] = entry.split(".");
    const key = `${item}/${sid}`;
    const scene = manifest.scenes[key];
    const raw = rawPath(item, sid, Number(tryNumber));
    if (!scene || !existsSync(raw)) throw new Error(`Không có ${key} lần ${tryNumber}`);
    const meta = JSON.parse(readFileSync(raw.replace(/\.png$/, ".json"), "utf8"));
    const dest = join(root, "images", item, `${sid}-new.jpg`);
    const info = await exportApproved(raw, dest);
    const note = `[duyệt tay sau khi xem ảnh] chọn lần ${tryNumber}; auto-QC chấm quá chặt`;
    Object.assign(scene, info, {
      source_path: raw, source_sha256: sha256(raw), path: dest, width: 1120, height: 1400, sha256: sha256(dest), format: "JPEG",
      qc_status: "APPROVED", qc_notes: note, prompt: meta.prompt, model_requested: meta.model,
      reference_path: meta.reference?.path || null, reference_sha256: meta.reference?.sha256 || null,
    });
    const attempt = scene.attempts.find((item) => item.attempt === Number(tryNumber));
    if (attempt) Object.assign(attempt, { qc_status: "APPROVED", qc_notes: note });
    for (const product of manifest.products || []) {
      if (product.item_key !== item) continue;
      for (const variant of product.variants) if (variant.planned_scene_id === sid) variant.image_path = dest;
      const related = Object.values(manifest.scenes).filter((other) => other.item_key === item);
      product.checkpoint = related.every((other) => other.qc_status === "APPROVED") ? "IMAGES_APPROVED" : "PARTIAL";
    }
    log({ event: "approve-manual", key, try: Number(tryNumber), bytes: info.bytes });
  }
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n");
  if (manifest.products) writeFileSync(productsPath, JSON.stringify(manifest.products, null, 2) + "\n");
}

async function main() {
  const approveEntries = process.argv.filter((item) => item.startsWith("--approve=")).map((item) => item.slice(10));
  if (approveEntries.length) {
    await approveManual(approveEntries);
    return;
  }
  const resetKeys = process.argv.filter((item) => item.startsWith("--reset=")).map((item) => item.slice(8).replace(".", "/"));
  if (resetKeys.length) {
    resetAuto(resetKeys);
    return;
  }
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
