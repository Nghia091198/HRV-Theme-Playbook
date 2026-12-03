import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const arg = (name) => process.argv.find((item) => item.startsWith(`--${name}=`))?.slice(name.length + 3) || "";
const configPath = arg("config");
if (!configPath) {
  console.error("Dùng: node scripts/haravan-articles.mjs --config=<articles-sync.json> [--only=HANDLE] [--dry]");
  process.exit(1);
}
const configDir = dirname(resolve(configPath));
const config = JSON.parse(readFileSync(configPath, "utf8"));
const articles = JSON.parse(readFileSync(resolve(configDir, config.articles), "utf8"));
const logPath = resolve(configDir, config.log || "haravan-articles.events.log");
const apiBase = config.api || "https://apis.haravan.com";
const dry = process.argv.includes("--dry");
const only = new Set(process.argv.filter((item) => item.startsWith("--only=")).map((item) => item.slice(7)));
const REQUEST_GAP_MS = 400;

const log = (entry) => {
  const line = JSON.stringify({ time: new Date().toISOString(), ...entry });
  appendFileSync(logPath, line + "\n");
  console.log(line);
};
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

let lastRequestAt = 0;
async function api(method, path, body) {
  const token = process.env.HARAVAN_ACCESS_TOKEN?.trim();
  if (!token) throw Object.assign(new Error("Thiếu HARAVAN_ACCESS_TOKEN"), { fatal: true });
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const wait = lastRequestAt + REQUEST_GAP_MS - Date.now();
    if (wait > 0) await sleep(wait);
    lastRequestAt = Date.now();
    const response = await fetch(apiBase + path, {
      method,
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json", "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(120_000),
    });
    if (response.status === 429) {
      await sleep(2000 * (attempt + 1));
      continue;
    }
    const text = await response.text();
    if (response.status === 401 || response.status === 403) throw Object.assign(new Error(`${method} ${path} → ${response.status} (token thiếu quyền web)`), { fatal: true });
    if (!response.ok) throw new Error(`${method} ${path} → ${response.status} ${text.slice(0, 200)}`);
    return text ? JSON.parse(text) : {};
  }
  throw new Error(`${method} ${path} → 429 quá nhiều lần`);
}

async function ensureBlog() {
  const { blogs = [] } = await api("GET", "/web/blogs.json");
  const existing = blogs.find((blog) => blog.handle === config.blogHandle);
  if (existing) return existing;
  if (dry) return { id: 0, handle: config.blogHandle };
  const { blog } = await api("POST", "/web/blogs.json", { blog: { title: config.blogTitle, handle: config.blogHandle } });
  log({ event: "blog-created", id: blog.id, handle: blog.handle });
  return blog;
}

async function listArticles(blogId) {
  const items = [];
  for (let page = 1; page < 20; page += 1) {
    const { articles: batch = [] } = await api("GET", `/web/blogs/${blogId}/articles.json?limit=250&page=${page}&fields=id,handle,image`);
    items.push(...batch);
    if (batch.length < 250) break;
  }
  return items;
}

function payload(article, withImage) {
  const data = {
    title: article.title,
    handle: article.handle,
    author: article.author,
    tags: article.tags,
    summary_html: `<p>${article.summary}</p>`,
    body_html: article.body,
    published: true,
  };
  const cover = join(config.coversDir, `article-${article.handle}.jpg`);
  if (withImage && existsSync(cover)) {
    data.image = { attachment: readFileSync(cover).toString("base64"), filename: `${article.handle}.jpg`, alt: article.title };
  }
  return data;
}

async function main() {
  const blog = await ensureBlog();
  log({ event: "blog", id: blog.id, handle: blog.handle });
  const existing = blog.id ? await listArticles(blog.id) : [];
  const byHandle = new Map(existing.map((item) => [item.handle, item]));
  const results = [];
  for (const article of articles) {
    if (only.size && !only.has(article.handle)) continue;
    const current = byHandle.get(article.handle);
    const hasCover = existsSync(join(config.coversDir, `article-${article.handle}.jpg`));
    if (dry) {
      log({ event: "dry", handle: article.handle, exists: Boolean(current), hasCover });
      continue;
    }
    try {
      const body = { article: payload(article, hasCover) };
      const { article: saved } = current
        ? await api("PUT", `/web/blogs/${blog.id}/articles/${current.id}.json`, { article: { id: current.id, ...body.article } })
        : await api("POST", `/web/blogs/${blog.id}/articles.json`, body);
      const { article: check } = await api("GET", `/web/blogs/${blog.id}/articles/${saved.id}.json`);
      const ok = Boolean(check.published_at) && (!hasCover || Boolean(check.image?.src));
      results.push({ handle: article.handle, ok });
      log({ event: "article", handle: article.handle, id: saved.id, status: current ? "updated" : "created", published: Boolean(check.published_at), image: Boolean(check.image?.src), ok });
    } catch (error) {
      log({ event: "article-error", handle: article.handle, error: String(error.message).slice(0, 240) });
      if (error.fatal) break;
    }
  }
  log({ event: "done", total: results.length, ok: results.filter((item) => item.ok).length });
}

main().catch((error) => {
  log({ event: "fatal", error: String(error.message).slice(0, 300) });
  process.exit(1);
});
