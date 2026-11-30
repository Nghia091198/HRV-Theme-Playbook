// Read-only: HTTP status of store pages (--path=/pages/x, repeatable).
const paths = process.argv.filter((a) => a.startsWith("--path=")).map((a) => a.slice(7));
for (const path of paths) {
  const response = await fetch(`https://tyt-kid.myharavan.com${path}`, { redirect: "manual" });
  const html = response.status === 200 ? await response.text() : "";
  const title = (html.match(/<title>([^<]*)<\/title>/i) || [])[1]?.trim() || null;
  console.log(JSON.stringify({ path, status: response.status, title }));
}
