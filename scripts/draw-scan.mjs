// Draws the abstract scan used in the hero. Everything here is invented geometry:
// no medical image is used as input.
import sharp from "sharp";

// Draws both sizes: node scripts/draw-scan.mjs, then node scripts/draw-scan.mjs large
const large = process.argv[2] === "large", scale = large ? 2 : 1;
const W = 960 * scale, H = 1160 * scale;
const px = Buffer.alloc(W * H * 3);
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const inside = (x, y, cx, cy, rx, ry, soft) => 1 - smooth(1 - soft, 1 + soft, Math.hypot((x - cx) / rx, (y - cy) / ry));
const line = (d, w) => Math.exp(-(d * d) / (w * w));
let seed = 7;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
  const x = (i / W) * 2 - 1, y = j / H, ax = Math.abs(x);
  const shoulder = 0.13 + 0.17 * smooth(0.22, 0.95, ax);
  const flank = 0.9 - 0.06 * smooth(0.5, 1, y);
  const body = smooth(shoulder - 0.03, shoulder + 0.05, y) * (1 - smooth(flank - 0.05, flank + 0.07, ax));
  const neck = (1 - smooth(0.2, 0.3, ax)) * (1 - smooth(0.2, 0.34, y));
  let v = 0.4 * Math.max(body, neck * 0.9);

  const lungTop = 0.2, side = x < 0 ? -1 : 1;
  const domeY = (x < 0 ? 0.755 : 0.785) + 0.42 * (ax - 0.36) ** 2;
  const width = 0.29 * Math.sqrt(Math.max(0, smooth(lungTop, 0.52, y))) + 0.03 * y;
  const lung = (1 - smooth(width - 0.05, width + 0.05, Math.abs(ax - (0.37 + 0.07 * smooth(0.25, 0.7, y)))))
    * smooth(lungTop - 0.02, lungTop + 0.06, y) * (1 - smooth(domeY - 0.012, domeY + 0.018, y));
  v -= 0.31 * lung;

  let vessels = 0;
  for (let k = 0; k < 9; k++) {
    const a = -1.15 + k * 0.29, dx = (ax - 0.13), dy = y - 0.46;
    const r = Math.hypot(dx, dy * 1.25), t = Math.atan2(dy * 1.25, dx) - a - 0.22 * Math.sin(r * 11 + k * 2 + side);
    vessels += line(t * r, 0.009) * (1 - smooth(0.1, 0.42, r)) * smooth(0.02, 0.1, r);
  }
  v += 0.12 * vessels * lung;

  v += 0.27 * line(ax, 0.085) * smooth(0.02, 0.1, y) * (1 - 0.25 * (0.5 + 0.5 * Math.cos(y * 118)));
  v += 0.32 * inside(x, y, 0.155, 0.625, 0.31, 0.155, 0.13) * (1 - smooth(0.76, 0.84, y));
  v += 0.2 * inside(x, y, 0.09, 0.4, 0.13, 0.09, 0.4);
  v += 0.2 * smooth(domeY - 0.01, domeY + 0.05, y) * body;

  for (let k = 0; k < 9; k++) {
    const y0 = 0.19 + k * 0.066, c = ax - 0.1;
    const back = y0 - 0.055 * Math.sin(c * 3.4) + 0.2 * c * c;
    const front = y0 + 0.075 + 0.17 * (0.8 - ax);
    const fade = smooth(0.08, 0.16, ax) * (1 - smooth(0.78, 0.9, ax)) * body;
    v += 0.1 * (smooth(back - 0.016, back - 0.008, y) - smooth(back + 0.008, back + 0.016, y)) * fade;
    v += 0.045 * (smooth(front - 0.014, front - 0.004, y) - smooth(front + 0.004, front + 0.014, y)) * fade * smooth(0.36, 0.55, ax);
  }
  const clav = 0.215 - 0.075 * ax + 0.016 * Math.sin(ax * 7);
  v += 0.21 * (smooth(clav - 0.017, clav - 0.007, y) - smooth(clav + 0.007, clav + 0.017, y)) * smooth(0.07, 0.12, ax) * (1 - smooth(0.7, 0.8, ax));

  // Raster lines keep it reading as a drawing instead of a photograph.
  const raster = 0.8 + 0.2 * Math.cos((j / (5 * scale)) * Math.PI * 2);
  v = Math.pow(Math.max(0, v), 0.92) * raster * 1.22 + (rand() - 0.5) * (large ? 0.012 : 0.03);
  const g = Math.max(0, Math.min(1, v));
  px.set([14 + g * 230, 16 + g * 231, 24 + g * 228], (j * W + i) * 3);
}
const toned = await sharp(px, { raw: { width: W, height: H, channels: 3 } })
  .webp({ quality: large ? 72 : 62 }).toFile(large ? "public/scan-large.webp" : "public/scan.webp");
console.log(toned.size);
// The hero uses the same drawing, blurred and small, as a height map.
if (!large) await sharp("public/scan.webp").greyscale().resize(192, 232).blur(1.6).webp({ quality: 88 }).toFile("public/relief.webp");
