import fs from 'fs';
import path from 'path';

const photoBuf = fs.readFileSync('photo.png');
const base64 = photoBuf.toString('base64');
const outDir = path.resolve('src/assets');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'photoBase64.ts'), `export const PHOTO_BASE64 = "data:image/jpeg;base64,${base64}";\n`);
console.log('Created photoBase64.ts successfully.');
