const fs = require('node:fs');
const path = require('node:path');
const out = path.join(__dirname, '..', 'www');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
fs.copyFileSync(path.join(__dirname, '..', 'index.html'), path.join(out, 'index.html'));
console.log('Prepared Delce mobile web assets:', out);
