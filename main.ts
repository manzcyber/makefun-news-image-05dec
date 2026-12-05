import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const source = new URL('./entry.png', import.meta.url);
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const target = join(outDir, 'entry.png');

mkdirSync(outDir, { recursive: true });
copyFileSync(source, target);

const bytes = readFileSync(target);
const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const isPng = bytes.length >= 24 && signature.every((v, i) => bytes[i] === v) && bytes.toString('ascii', 12, 16) === 'IHDR';
const width = isPng ? bytes.readUInt32BE(16) : 0;
const height = isPng ? bytes.readUInt32BE(20) : 0;

if (!isPng) console.error('entry.png: missing or not a PNG');
if (bytes.length > 1048576) console.error(`entry.png: ${bytes.length} bytes exceeds the 1 MiB cap`);
if (isPng && (width !== 1024 || height !== 1024)) console.error(`entry.png: ${width}x${height} pixels, expected 1024x1024`);
if (isPng && bytes.length <= 1048576 && width === 1024 && height === 1024) console.log(`entry.png: ${bytes.length} bytes, ${width}x${height}, within limits`);
