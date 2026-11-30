import { mkdtemp, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

export function makeJpeg(width, height, extraBytes = 0) {
  const header = Buffer.from([
    0xff, 0xd8,
    0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x00, 0x00, 0x01, 0x00, 0x01, 0x00, 0x00,
    0xff, 0xc0, 0x00, 0x11, 0x08,
    (height >> 8) & 0xff, height & 0xff,
    (width >> 8) & 0xff, width & 0xff,
    0x03, 0x01, 0x11, 0x00, 0x02, 0x11, 0x00, 0x03, 0x11, 0x00,
  ]);
  return Buffer.concat([header, Buffer.alloc(extraBytes), Buffer.from([0xff, 0xd9])]);
}

export async function createImageFiles(specifications) {
  const directory = await mkdtemp(path.join(os.tmpdir(), "haravan-content-manager-"));
  const paths = [];
  for (let index = 0; index < specifications.length; index += 1) {
    const specification = specifications[index];
    const filePath = path.join(directory, specification.name ?? `image-${index + 1}.jpg`);
    await writeFile(filePath, makeJpeg(specification.width, specification.height, specification.extraBytes));
    paths.push(filePath);
  }
  return paths;
}

export function jsonResponse(status, data, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json", ...headers },
  });
}

export class StubClient {
  constructor(handler) {
    this.handler = handler;
    this.calls = [];
  }

  request(method, endpoint, payload) {
    this.calls.push({ method, endpoint, payload });
    return this.handler({ method, endpoint, payload, calls: this.calls });
  }

  get(endpoint, query) {
    return this.request("GET", endpoint, query);
  }

  post(endpoint, body) {
    return this.request("POST", endpoint, body);
  }

  put(endpoint, body) {
    return this.request("PUT", endpoint, body);
  }
}
