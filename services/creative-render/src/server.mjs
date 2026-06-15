/**
 * INVORA Creative Render — Satori → SVG → PNG (affiche, story, invitation).
 * POST /render { styleKit, supportKind, metadata, width?, height? }
 */
import { createServer } from 'node:http';
import { renderCreativePng } from './render.mjs';

const PORT = Number(process.env.CREATIVE_RENDER_PORT ?? 8791);

createServer(async (req, res) => {
  if (req.method === 'GET' && req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, service: 'creative-render' }));
    return;
  }

  if (req.method !== 'POST' || req.url !== '/render') {
    res.writeHead(404);
    res.end('Not found');
    return;
  }

  try {
    const body = await readBody(req);
    const payload = JSON.parse(body);
    const png = await renderCreativePng(payload);
    res.writeHead(200, {
      'Content-Type': 'image/png',
      'Content-Disposition': `attachment; filename="${payload.supportKind ?? 'export'}.png"`,
    });
    res.end(png);
  } catch (error) {
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: String(error) }));
  }
}).listen(PORT, () => {
  console.log(`creative-render listening on :${PORT}`);
});

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}
