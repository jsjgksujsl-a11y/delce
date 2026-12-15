const fs = require('node:fs');
const path = require('node:path');

// Delce icon: the user's supplied yellow rounded square and navy checkmark.
const size = 256;
const supersample = 4;
const scale = supersample;
const pixelBytes = size * size * 4;
const maskStride = Math.ceil(size / 32) * 4;
const maskBytes = maskStride * size;
const dibBytes = 40 + pixelBytes + maskBytes;
const ico = Buffer.alloc(22 + dibBytes);

ico.writeUInt16LE(0, 0);
ico.writeUInt16LE(1, 2);
ico.writeUInt16LE(1, 4);
ico.writeUInt8(0, 6);
ico.writeUInt8(0, 7);
ico.writeUInt8(0, 8);
ico.writeUInt8(0, 9);
ico.writeUInt16LE(1, 10);
ico.writeUInt16LE(32, 12);
ico.writeUInt32LE(dibBytes, 14);
ico.writeUInt32LE(22, 18);

const dib = 22;
ico.writeUInt32LE(40, dib);
ico.writeInt32LE(size, dib + 4);
ico.writeInt32LE(size * 2, dib + 8);
ico.writeUInt16LE(1, dib + 12);
ico.writeUInt16LE(32, dib + 14);
ico.writeUInt32LE(0, dib + 16);
ico.writeUInt32LE(pixelBytes, dib + 20);

const yellow = [244, 215, 61];
const navy = [25, 35, 72];
const check = [[70, 130], [113, 174], [190, 78]];
const strokeRadius = 13.5;

function roundedSquareDistance(x, y) {
  const radius = 48;
  const qx = Math.abs(x - size / 2) - (size / 2 - radius);
  const qy = Math.abs(y - size / 2) - (size / 2 - radius);
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) +
    Math.min(Math.max(qx, qy), 0) - radius;
}

function segmentDistance(px, py, a, b) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const length2 = dx * dx + dy * dy;
  const t = Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / length2));
  return Math.hypot(px - (a[0] + t * dx), py - (a[1] + t * dy));
}

for (let y = 0; y < size; y++) {
  for (let x = 0; x < size; x++) {
    let red = 0, green = 0, blue = 0, alpha = 0;
    for (let sy = 0; sy < scale; sy++) {
      for (let sx = 0; sx < scale; sx++) {
        const px = x + (sx + 0.5) / scale;
        const py = y + (sy + 0.5) / scale;
        if (roundedSquareDistance(px, py) > 0) continue;

        const onCheck =
          segmentDistance(px, py, check[0], check[1]) <= strokeRadius ||
          segmentDistance(px, py, check[1], check[2]) <= strokeRadius;
        const color = onCheck ? navy : yellow;
        red += color[0];
        green += color[1];
        blue += color[2];
        alpha += 255;
      }
    }

    const samples = scale * scale;
    const offset = dib + 40 + ((size - 1 - y) * size + x) * 4;
    if (alpha === 0) {
      ico[offset] = 0;
      ico[offset + 1] = 0;
      ico[offset + 2] = 0;
      ico[offset + 3] = 0;
    } else {
      ico[offset] = Math.round(blue / samples);
      ico[offset + 1] = Math.round(green / samples);
      ico[offset + 2] = Math.round(red / samples);
      ico[offset + 3] = Math.round(alpha / samples);
    }
  }
}

const output = path.join(__dirname, '..', 'assets', 'icon.ico');
fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, ico);
console.log('Generated Delce icon from the approved yellow-and-navy design:', output);
