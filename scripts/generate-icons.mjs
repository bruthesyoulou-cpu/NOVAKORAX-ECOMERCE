import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    const byte = buf[i];
    crc = crc ^ byte;
    for (let j = 0; j < 8; j++) {
      const mask = -(crc & 1);
      crc = (crc >>> 1) ^ (0xedb88320 & mask);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function makePng(width, height, rgbaBuffer) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  // IHDR
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData[8] = 8; // 8-bit depth
  ihdrData[9] = 6; // RGBA
  ihdrData[10] = 0; // compression
  ihdrData[11] = 0; // filter
  ihdrData[12] = 0; // interlace

  const ihdrChunk = createChunk('IHDR', ihdrData);

  // Scanlines with filter byte 0 (None)
  const rowBytes = width * 4;
  const filtered = Buffer.alloc(height * (rowBytes + 1));
  for (let y = 0; y < height; y++) {
    const rowStart = y * (rowBytes + 1);
    filtered[rowStart] = 0; // filter 0
    rgbaBuffer.copy(filtered, rowStart + 1, y * rowBytes, (y + 1) * rowBytes);
  }

  const compressed = zlib.deflateSync(filtered, { level: 9 });
  const idatChunk = createChunk('IDAT', compressed);
  const iendChunk = createChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

function createChunk(type, data) {
  const len = data.length;
  const chunk = Buffer.alloc(4 + 4 + len + 4);
  chunk.writeUInt32BE(len, 0);
  chunk.write(type, 4, 4, 'ascii');
  data.copy(chunk, 8);
  const typeAndData = chunk.subarray(4, 8 + len);
  const crc = crc32(typeAndData);
  chunk.writeUInt32BE(crc, 8 + len);
  return chunk;
}

// Point in polygon test
function pointInPolygon(px, py, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], yi = poly[i][1];
    const xj = poly[j][0], yj = poly[j][1];
    const intersect = ((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const l2 = (x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1);
  if (l2 === 0) return Math.hypot(px - x1, py - y1);
  let t = ((px - x1) * (x2 - x1) + (py - y1) * (y2 - y1)) / l2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (x1 + t * (x2 - x1)), py - (y1 + t * (y2 - y1)));
}

function distToPolygonBorder(px, py, poly) {
  let minDist = Infinity;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const d = distToSegment(px, py, poly[i][0], poly[i][1], poly[j][0], poly[j][1]);
    if (d < minDist) minDist = d;
  }
  return minDist;
}

const polygons = [
  // Bec
  [[40, 90], [80, 75], [70, 100]],
  // Tête
  [[80, 75], [110, 65], [115, 90], [70, 100]],
  // Cou / Gorge
  [[70, 100], [115, 90], [100, 125], [75, 120]],
  // Corps central
  [[100, 125], [115, 90], [145, 115], [130, 150], [95, 145]],
  // Aile supérieure gauche
  [[110, 65], [155, 45], [140, 80], [115, 90]],
  // Aile supérieure droite
  [[155, 45], [185, 35], [165, 70], [140, 80]],
  // Aile inférieure plumes
  [[140, 80], [165, 70], [150, 105], [145, 115]],
  // Flanc inférieur
  [[95, 145], [130, 150], [115, 175], [85, 160]],
  // Queue
  [[115, 175], [130, 150], [155, 185], [130, 190]],
];

const eyePoly = [[90, 83], [95, 80], [100, 83], [95, 86]];

function renderIcon(size) {
  const buf = Buffer.alloc(size * size * 4);
  const center = size / 2;
  const radius = size * 0.46;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const dx = x - center;
      const dy = y - center;
      const distFromCenter = Math.hypot(dx, dy);

      // Background: Deep obsidian/black radial circle
      let r = 10, g = 10, b = 15, a = 255;

      // Glow border on outer circle
      if (distFromCenter < radius) {
        // Inner gradient
        const t = distFromCenter / radius;
        r = Math.round(10 + 15 * (1 - t));
        g = Math.round(12 + 18 * (1 - t));
        b = Math.round(20 + 30 * (1 - t));
      } else if (distFromCenter <= radius + 2) {
        // Anti-aliased outer edge
        const edgeAlpha = Math.max(0, 1 - (distFromCenter - radius) / 2);
        a = Math.round(255 * edgeAlpha);
      } else {
        // Outside circle: transparent
        a = 0;
      }

      // Outer golden/cyan neon rim
      if (distFromCenter < radius && distFromCenter > radius - (size * 0.03)) {
        const rimT = (distFromCenter - (radius - size * 0.03)) / (size * 0.03);
        const angle = Math.atan2(dy, dx);
        const goldWeight = (Math.sin(angle) + 1) / 2;
        const rimR = 212 * goldWeight + 0 * (1 - goldWeight);
        const rimG = 175 * goldWeight + 240 * (1 - goldWeight);
        const rimB = 55 * goldWeight + 255 * (1 - goldWeight);
        r = Math.round(r * (1 - rimT * 0.8) + rimR * rimT * 0.8);
        g = Math.round(g * (1 - rimT * 0.8) + rimG * rimT * 0.8);
        b = Math.round(b * (1 - rimT * 0.8) + rimB * rimT * 0.8);
      }

      // Map (x, y) to SVG viewBox 0..200
      const scale = (size * 0.72) / 200;
      const offsetX = (size - 200 * scale) / 2;
      const offsetY = (size - 200 * scale) / 2;

      const svgX = (x - offsetX) / scale;
      const svgY = (y - offsetY) / scale;

      // Check Eye
      if (pointInPolygon(svgX, svgY, eyePoly)) {
        r = 255; g = 215; b = 0; a = 255;
      } else {
        // Check polygons
        let inAnyFacet = false;
        let minBorderDist = Infinity;

        for (const poly of polygons) {
          if (pointInPolygon(svgX, svgY, poly)) {
            inAnyFacet = true;
          }
          const bd = distToPolygonBorder(svgX, svgY, poly);
          if (bd < minBorderDist) minBorderDist = bd;
        }

        if (inAnyFacet) {
          // Facet fill: Obsidian with slight solar glow
          const facetT = (svgY - 35) / 155;
          const darkR = 15 + Math.round(25 * facetT);
          const darkG = 23 + Math.round(20 * facetT);
          const darkB = 42 + Math.round(15 * facetT);
          
          r = darkR;
          g = darkG;
          b = darkB;

          // Solar gold facet borders
          const borderWidthInSvg = 2.0;
          if (minBorderDist < borderWidthInSvg) {
            const borderAlpha = 1 - (minBorderDist / borderWidthInSvg);
            const goldR = 245, goldG = 180, goldB = 30;
            r = Math.round(r * (1 - borderAlpha) + goldR * borderAlpha);
            g = Math.round(g * (1 - borderAlpha) + goldG * borderAlpha);
            b = Math.round(b * (1 - borderAlpha) + goldB * borderAlpha);
          }
        } else if (minBorderDist < 1.5 && a > 0) {
          // Outer edge stroke of crow
          const edgeAlpha = (1 - minBorderDist / 1.5) * 0.9;
          r = Math.round(r * (1 - edgeAlpha) + 212 * edgeAlpha);
          g = Math.round(g * (1 - edgeAlpha) + 175 * edgeAlpha);
          b = Math.round(b * (1 - edgeAlpha) + 55 * edgeAlpha);
        }
      }

      buf[idx] = r;
      buf[idx + 1] = g;
      buf[idx + 2] = b;
      buf[idx + 3] = a;
    }
  }

  return makePng(size, size, buf);
}

const iconsDir = path.resolve('public/icons');
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

const icon192 = renderIcon(192);
fs.writeFileSync(path.join(iconsDir, 'icon-192x192.png'), icon192);
console.log('✅ Generated public/icons/icon-192x192.png (' + icon192.length + ' bytes)');

const icon512 = renderIcon(512);
fs.writeFileSync(path.join(iconsDir, 'icon-512x512.png'), icon512);
console.log('✅ Generated public/icons/icon-512x512.png (' + icon512.length + ' bytes)');
