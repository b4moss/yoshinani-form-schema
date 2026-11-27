import { cp, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const srcStyles = path.join(rootDir, 'styles');
const destStyles = path.join(rootDir, 'dist', 'styles');

await mkdir(destStyles, { recursive: true });
await cp(srcStyles, destStyles, { recursive: true });
console.log('Copied styles to dist/styles');
