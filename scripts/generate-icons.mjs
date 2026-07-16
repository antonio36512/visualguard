// scripts/generate-icons.mjs
// Generates PNG icons using pure Node.js (no dependencies)
// Run: node scripts/generate-icons.mjs

import { writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { deflateSync } from "node:zlib";

const __dirname = dirname(fileURLToPath(import.meta.url));
const iconsDir = join(__dirname, "..", "public", "icons");
mkdirSync(iconsDir, { recursive: true });

function createPNG(size) {
  const width = size;
  const height = size;
  const pixels = [];

  const cx = width / 2;
  const cy = height * 0.44;
  const eyeR = width * 0.22;
  const pupilR = width * 0.08;
  const cornerR = width * 0.18;

  for (let y = 0; y < height; y++) {
    pixels.push(0); // PNG filter: None
    for (let x = 0; x < width; x++) {
      // Rounded rectangle mask
      const inRR =
        (x >= cornerR && x <= width - cornerR) ||
        (x < cornerR && y >= cornerR && y <= height - cornerR) ||
        (x > width - cornerR && y >= cornerR && y <= height - cornerR);
      const inTop = y >= 0;
      const inBottom = y <= height;
      const inBounds = inRR && inTop && inBottom;

      if (!inBounds) {
        pixels.push(0, 0, 0, 0); // transparent
        continue;
      }

      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);

      // Eye ring
      const ringOuter = eyeR + width * 0.025;
      const ringInner = eyeR - width * 0.025;
      const isRing = dist <= ringOuter && dist >= ringInner;

      // Pupil
      const isPupil = dist <= pupilR;

      // Eyelid arc (top)
      const lidDy = y - (cy - eyeR * 0.3);
      const lidDx = Math.abs(x - cx);
      const lidCurve = eyeR * 1.1;
      const isLid = lidDy < 0 && lidDy > -width * 0.06 && lidDx < lidCurve && dist > eyeR * 0.6;

      if (isPupil) {
        // Cyan pupil
        pixels.push(6, 182, 212, 255);
      } else if (isRing) {
        // Cyan ring
        pixels.push(6, 182, 212, 200);
      } else if (isLid) {
        // Dark cyan lid
        pixels.push(8, 60, 80, 180);
      } else {
        // Background #0f172a
        pixels.push(15, 23, 42, 255);
      }
    }
  }

  const raw = Buffer.from(pixels);
  const compressed = deflateSync(raw, { level: 9 });

  // Build PNG
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;

  return Buffer.concat([
    sig,
    chunk("IHDR", ihdr),
    chunk("IDAT", compressed),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const t = Buffer.from(type, "ascii");
  const body = Buffer.concat([t, data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, crc]);
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let j = 0; j < 8; j++) c = (c & 1) ? (c >>> 1) ^ 0xedb88320 : c >>> 1;
  }
  return (c ^ 0xffffffff) >>> 0;
}

console.log("Generating PNG icons...");
writeFileSync(join(iconsDir, "icon-192.png"), createPNG(192));
console.log("  ✓ icon-192.png (192x192)");
writeFileSync(join(iconsDir, "icon-512.png"), createPNG(512));
console.log("  ✓ icon-512.png (512x512)");
console.log("Done!");
