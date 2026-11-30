import { createRequire } from "node:module";

// Read-only: installed Lighthouse version, its categories, and the audits of any category whose id or title mentions
// "agent" (Agentic Browsing).
const require = createRequire(import.meta.url);
const pkg = require("lighthouse/package.json");
const { default: config } = await import("lighthouse/core/config/default-config.js");
const categories = Object.entries(config.categories || {}).map(([id, c]) => ({ id, title: typeof c.title === "string" ? c.title : c.title?.formattedDefault || String(c.title), audits: (c.auditRefs || []).length }));
const agentic = Object.entries(config.categories || {}).filter(([id, c]) => /agent/i.test(id) || /agent/i.test(JSON.stringify(c.title)));
console.log(JSON.stringify({
  lighthouse_version: pkg.version,
  categories,
  agentic: agentic.map(([id, c]) => ({ id, audits: (c.auditRefs || []).map((r) => `${r.id} (weight ${r.weight}${r.group ? `, ${r.group}` : ""})`) })),
}, null, 1));
