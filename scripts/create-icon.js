const fs = require('node:fs');
const path = require('node:path');

const size = 256;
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

const check = [
  [55, 135], [82, 108], [117, 143],
  [187, 70], [213, 96], [117, 192]
];

function insidePolygon(x, y) {
  let inside = false;
  for (let i = 0, j = check.length - 1; i < check.length; j = i++) {
    const [xi, yi] = check[i];
    const [xj, yj] = check[j];
    const crosses = ((yi > y) !== (yj > y)) &&
      (x < ((xj - xi) * (y - yi)) / (yj - yi) + xi);
    if (crosses) inside = !inside;
  }
  return inside;
}

for (let y = 0; y < size; y++) {
  for (let x = 0; x < size; x++) {
    const black = insidePolygon(x + 0.5, y + 0.5);
    const offset = dib + 40 + ((size - 1 - y) * size + x) * 4;
    ico[offset] = black ? 18 : 255;
    ico[offset + 1] = black ? 18 : 205;
    ico[offset + 2] = black ? 18 : 0;
    ico[offset + 3] = 255;
  }
}

const output = path.join(__dirname, '..', 'assets', 'icon.ico');
fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, ico);
console.log('Generated valid Delce Windows icon:', output);
