import { HaravanClient } from "../mcp/haravan-client.mjs";

// Read-only: URLs to capture for the settings guide screenshots (pages with their template, blogs + one article).
const client = new HaravanClient();
const get = async (endpoint, query) => {
  try {
    return (await client.get(endpoint, query)).data;
  } catch (error) {
    return { error: String(error?.message ?? error) };
  }
};
const pages = await get("/web/pages.json", { limit: 50 });
const blogs = await get("/web/blogs.json");
const report = {
  pages: (pages.pages ?? []).map((p) => `/pages/${p.handle}  [${p.template_suffix ? `page.${p.template_suffix}` : "page"}]${p.published_at ? "" : " (ẩn)"}`),
  blogs: [],
};
for (const blog of blogs.blogs ?? []) {
  const articles = await get(`/web/blogs/${blog.id}/articles.json`, { limit: 3 });
  report.blogs.push({ blog: `/blogs/${blog.handle}`, articles: (articles.articles ?? []).map((a) => `/blogs/${blog.handle}/${a.handle}`) });
}
console.log(JSON.stringify(report, null, 1));
