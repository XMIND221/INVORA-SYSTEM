#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { writeFileSync } from 'node:fs';
import { renderCreativePng } from './src/render.mjs';

const input = process.argv[2];
const output = process.argv[3] ?? 'out.png';
if (!input) {
  console.error('Usage: node src/cli.mjs payload.json [out.png]');
  process.exit(1);
}

const payload = JSON.parse(readFileSync(input, 'utf8'));
const png = await renderCreativePng(payload);
writeFileSync(output, png);
console.log(`Wrote ${output}`);
