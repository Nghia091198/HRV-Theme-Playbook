// Read-only: favicon state on the live store — <link rel="icon"> tags in the home HTML, and whether the theme
// assets favicon.png / favicon.ico exist on the CDN (status, type, size).
const html = await (await fetch("https://tyt-kid.myharavan.com/")).text();
const links = [...html.matchAll(/<link[^>]+rel="[^"]*(?:icon|apple-touch-icon)[^"]*"[^>]*>/g)].map((m) => m[0]);
const assetBase = (html.match(/\/\/cdn\.hstatic\.net\/themes\/\d+\/\d+\/\d+\//) || [])[0];
const assets = [];
for (const name of ["favicon.png", "favicon.ico"]) {
  if (!assetBase) break;
  const response = await fetch(`https:${assetBase}${name}`);
  const body = response.ok ? Buffer.from(await response.arrayBuffer()) : null;
  assets.push({ name, status: response.status, type: response.headers.get("content-type"), kb: body ? Math.round(body.length / 102.4) / 10 : null });
}
console.log(JSON.stringify({ icon_links: links, asset_base: assetBase, assets }, null, 1));
