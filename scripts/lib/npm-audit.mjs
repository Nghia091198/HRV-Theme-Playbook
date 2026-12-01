export const SEVERITY_ORDER = Object.freeze(["critical", "high", "moderate", "low", "info"]);

export function summarizeAudit(report) {
  const vulnerabilities = Object.values(report?.vulnerabilities ?? {});
  const items = vulnerabilities.map((entry) => ({
    name: entry.name,
    severity: entry.severity,
    direct: Boolean(entry.isDirect),
    range: entry.range,
    via: (entry.via ?? []).map((via) => (typeof via === "string" ? via : `${via.title ?? via.name} (${via.url ?? via.source ?? ""})`.trim())),
    fix: entry.fixAvailable === true ? "có, không đổi phiên bản lớn"
      : entry.fixAvailable ? `nâng ${entry.fixAvailable.name}@${entry.fixAvailable.version}${entry.fixAvailable.isSemVerMajor ? " (đổi phiên bản lớn)" : ""}`
        : "chưa có bản sửa",
  }));
  items.sort((a, b) => SEVERITY_ORDER.indexOf(a.severity) - SEVERITY_ORDER.indexOf(b.severity) || a.name.localeCompare(b.name));
  return { counts: report?.metadata?.vulnerabilities ?? {}, items };
}
