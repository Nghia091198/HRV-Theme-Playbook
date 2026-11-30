// Read-only: does the Haravan CDN serve resized variants of theme asset images (size suffix like _large / _grande /
// _1024x1024 before the extension)? Prints status, content type and size per variant.
const BASE = "https://cdn.hstatic.net/themes/200001116561/1001492566/14/";
const NAMES = ["hcs_6_image.png", "hmb_m_image.png"];
const SUFFIXES = ["", "_large", "_grande", "_medium", "_1024x1024", "_master"];
for (const name of NAMES) {
  for (const suffix of SUFFIXES) {
    const file = name.replace(/(\.\w+)$/, `${suffix}$1`);
    const response = await fetch(BASE + file, { headers: { Accept: "image/webp,image/*" } });
    const body = response.ok ? Buffer.from(await response.arrayBuffer()) : null;
    console.log(JSON.stringify({ file, status: response.status, type: response.headers.get("content-type"), kb: body ? Math.round(body.length / 1024) : null }));
  }
}
