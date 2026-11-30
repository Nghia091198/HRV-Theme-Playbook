import { readFile } from "node:fs/promises";

// Read-only: DOM size, main-thread breakdown and long tasks from a saved Lighthouse JSON.
const file = process.argv.find((a) => a.startsWith("--file="))?.slice(7) || "output/lighthouse-perf-_.json";
const lhr = JSON.parse(await readFile(file, "utf8"));
const a = (id) => lhr.audits[id];
const dom = a("dom-size") || a("dom-size-insight");
console.log(JSON.stringify({
  dom: dom?.displayValue,
  dom_items: (dom?.details?.items ?? []).slice(0, 4).map((i) => ({ statistic: i.statistic, value: i.value?.value ?? i.value, node: i.node?.snippet?.slice(0, 90) })),
  main_thread: (a("mainthread-work-breakdown")?.details?.items ?? []).map((i) => `${i.groupLabel}: ${Math.round(i.duration)} ms`),
  long_tasks: (a("long-tasks")?.details?.items ?? []).slice(0, 8).map((i) => `${Math.round(i.startTime)}ms +${Math.round(i.duration)}ms ${String(i.url).split("/").pop().split("?")[0]}`),
}, null, 1));
