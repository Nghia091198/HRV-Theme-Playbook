// Read-only: home HTML transfer size by requested encoding (br / gzip / none), several attempts each, plus the
// content-encoding the server answered with. Uses raw byte counts from the response stream.
import https from "node:https";

const URL_HOME = "https://tyt-kid.myharavan.com/";
const fetchRaw = (encoding) => new Promise((resolve, reject) => {
  const req = https.get(URL_HOME, { headers: { "Accept-Encoding": encoding, "User-Agent": "Mozilla/5.0 (Linux; Android 11) Chrome/126 Mobile", Accept: "text/html" } }, (res) => {
    let bytes = 0;
    res.on("data", (chunk) => { bytes += chunk.length; });
    res.on("end", () => resolve({ encoding_sent: res.headers["content-encoding"] || "none", kb: Math.round(bytes / 1024), cache: res.headers["x-cache"] || res.headers["cf-cache-status"] || res.headers["x-proxy-cache"] || null, server: res.headers.server || null }));
  });
  req.on("error", reject);
});
const out = {};
for (const encoding of ["br, gzip", "gzip", "identity"]) {
  out[encoding] = [];
  for (let i = 0; i < 4; i += 1) out[encoding].push(await fetchRaw(encoding));
}
console.log(JSON.stringify(out, null, 1));
