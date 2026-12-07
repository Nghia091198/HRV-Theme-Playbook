import { imageIdFromFileName, isImageFileName, isRemoteUrl, slugifyGroupLabel } from "./settings-v2.mjs";

export const IMAGE_SETTING_TYPES = Object.freeze(["image_picker"]);
export const UPLOAD_DIR_NAME = "upload-settings";
export const CHECKLIST_FILE = "DANH-SACH-UP.md";

export const UPLOAD_STATUS = Object.freeze({
  uploaded: "đã up",
  pending: "chưa up",
  missingSource: "thiếu file",
});

export const SIZE_LIMITS_KB = Object.freeze([
  Object.freeze({ minWidth: 1200, maxKb: 1024 }),
  Object.freeze({ minWidth: 800, maxKb: 500 }),
  Object.freeze({ minWidth: 0, maxKb: 200 }),
]);

const UPLOAD_OVERRIDE_PATTERN = /upload[^`]*`([^`]+\.(?:png|jpe?g|gif|svg|ico))`/i;
const TABLE_ID_PATTERN = /^\|\s*`([a-z0-9_]+)`\s*\|/i;

export function imageSettings(schema) {
  const rows = [];
  schema.forEach((group, groupIndex) => {
    for (const setting of group.settings || []) {
      if (!IMAGE_SETTING_TYPES.includes(setting.type) || !setting.id) continue;
      rows.push({ id: setting.id, label: setting.label || "", info: setting.info || "", group: group.name, groupIndex });
    }
  });
  return rows;
}

export function groupFolderName(groupIndex, groupName) {
  return `${String(groupIndex + 1).padStart(2, "0")}-${slugifyGroupLabel(groupName)}`;
}

export function sizeLimitKb(width) {
  return SIZE_LIMITS_KB.find((limit) => width >= limit.minWidth).maxKb;
}

export function parseUploadOverrides(readmeText) {
  const overrides = {};
  for (const line of readmeText.split(/\r?\n/)) {
    const id = line.match(TABLE_ID_PATTERN)?.[1];
    const source = line.match(UPLOAD_OVERRIDE_PATTERN)?.[1];
    if (id && source) overrides[id] = source;
  }
  return overrides;
}

export function indexImageFiles(relativePaths) {
  const byId = new Map();
  for (const file of relativePaths) {
    const name = file.split("/").pop();
    if (!isImageFileName(name)) continue;
    const id = imageIdFromFileName(name);
    if (!byId.has(id)) byId.set(id, []);
    byId.get(id).push(file);
  }
  return byId;
}

export function pickSource(id, index, overrides) {
  if (overrides[id]) return { file: overrides[id], duplicates: [] };
  const found = index.get(id) || [];
  return { file: found[0] || "", duplicates: found.slice(1) };
}

export function uploadStatus(value, hasSource) {
  if (isRemoteUrl(value)) return UPLOAD_STATUS.uploaded;
  return hasSource ? UPLOAD_STATUS.pending : UPLOAD_STATUS.missingSource;
}

export function checklistMarkdown(themeName, rows) {
  const count = (status) => rows.filter((row) => row.status === status).length;
  const lines = [
    `# Ảnh setting cần up — ${themeName}`,
    "",
    `Sinh bởi \`scripts/setting-images-pack.mjs\`. Mỗi thư mục con là một group trong Theme editor; tên file = id ô ảnh.`,
    "",
    `Tổng ${rows.length} ô · ${UPLOAD_STATUS.uploaded}: ${count(UPLOAD_STATUS.uploaded)} · ${UPLOAD_STATUS.pending}: ${count(UPLOAD_STATUS.pending)} · ${UPLOAD_STATUS.missingSource}: ${count(UPLOAD_STATUS.missingSource)}`,
    "",
    "| Thư mục | Ô (id) | Nhãn | File | Kích thước | KB | Trạng thái | Ghi chú |",
    "|---|---|---|---|---|---|---|---|",
  ];
  for (const row of rows) {
    const size = row.width ? `${row.width}×${row.height}` : "";
    const notes = [row.overLimit ? `vượt ${row.limitKb} KB` : "", row.duplicates?.length ? `trùng: ${row.duplicates.join(", ")}` : ""].filter(Boolean).join("; ");
    lines.push(`| ${row.folder} | \`${row.id}\` | ${row.label} | ${row.fileName || ""} | ${size} | ${row.kb ?? ""} | ${row.status} | ${notes} |`);
  }
  return `${lines.join("\n")}\n`;
}
