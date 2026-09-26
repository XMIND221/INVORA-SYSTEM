import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const htmlPath = path.join(root, 'supabase/functions/claim-open/claim.html');
const smPath = path.join(root, 'supabase/functions/claim-open/_sm.png');
const srcPng = path.join(root, 'apps/mobile/assets/brand/invora-symbole-blanc.png');

const ps = `
Add-Type -AssemblyName System.Drawing
$img = [System.Drawing.Image]::FromFile('${srcPng.replace(/'/g, "''")}')
$h = 72; $w = [int]($img.Width * $h / $img.Height)
$bmp = New-Object System.Drawing.Bitmap $w, $h
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.DrawImage($img, 0, 0, $w, $h)
$bmp.Save('${smPath.replace(/'/g, "''")}', [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $bmp.Dispose(); $img.Dispose()
`;

execFileSync('powershell', ['-NoProfile', '-Command', ps], { stdio: 'inherit' });

const b64 = fs.readFileSync(smPath).toString('base64');
let html = fs.readFileSync(htmlPath, 'utf8');

if (!html.includes('.logo {')) {
  html = html.replace(
    `    .mark {
      font-size: 0.72rem;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: #E4703A;
      margin: 0 0 14px;
    }`,
    `    .mark {
      font-size: 0.72rem;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: #E4703A;
      margin: 0 0 14px;
    }
    .logo {
      display: block;
      width: 72px;
      height: 72px;
      margin: 0 auto 16px;
      object-fit: contain;
    }`,
  );
}

if (!html.includes('<p class="mark">INVORA</p>')) {
  throw new Error('mark node not found');
}

html = html.replace(
  '<p class="mark">INVORA</p>',
  `<img class="logo" src="data:image/png;base64,${b64}" alt="INVORA" width="72" height="72" />`,
);

fs.writeFileSync(htmlPath, html, 'utf8');
fs.unlinkSync(smPath);

if (!html.includes('Récupérez') || !html.includes('data:image/png;base64')) {
  throw new Error('patch verification failed');
}

console.log('claim.html logo patched');
