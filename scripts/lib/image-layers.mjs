export const DEFAULT_SATURATION_MIN = 0.2;
export const OPAQUE = 255;

export function saturationAlpha(pixels, channels, minSaturation = DEFAULT_SATURATION_MIN) {
  const alpha = new Uint8Array(pixels.length / channels);
  for (let pixel = 0, offset = 0; pixel < alpha.length; pixel += 1, offset += channels) {
    const max = Math.max(pixels[offset], pixels[offset + 1], pixels[offset + 2]);
    const min = Math.min(pixels[offset], pixels[offset + 1], pixels[offset + 2]);
    const saturation = max === 0 ? 0 : (max - min) / max;
    alpha[pixel] = saturation > minSaturation ? OPAQUE : 0;
  }
  return alpha;
}

export function minAlpha(...layers) {
  const result = new Uint8Array(layers[0].length);
  for (let index = 0; index < result.length; index += 1) result[index] = Math.min(...layers.map((layer) => layer[index]));
  return result;
}

export function polygonMaskSvg(points, width, height) {
  if (!Array.isArray(points) || points.length < 3) throw new Error("Đa giác cần ít nhất 3 điểm [x, y].");
  const list = points.map(([x, y]) => `${x},${y}`).join(" ");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="#000"/><polygon points="${list}" fill="#fff"/></svg>`;
}

export function lowerEllipseMaskSvg({ y, cx, cy, rx, ry }, width, height) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="${width}" height="${y}" fill="#fff"/><rect y="${y}" width="${width}" height="${Math.max(0, height - y)}" fill="#000"/><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fff"/></svg>`;
}
