import { legalDocument } from '../_shared/legal-docs.ts';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

Deno.serve((req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: { 'Access-Control-Allow-Origin': '*' },
    });
  }

  const url = new URL(req.url);
  const doc = legalDocument((url.searchParams.get('doc') ?? 'privacy').trim());
  if (!doc) {
    return new Response('Document introuvable. Utilisez ?doc=privacy ou ?doc=terms.', {
      status: 404,
      headers: { 'Content-Type': 'text/plain; charset=UTF-8' },
    });
  }

  const sections = doc.sections
    .map(
      (s) =>
        `<h2>${escapeHtml(s.heading)}</h2><p>${escapeHtml(s.body)}</p>`,
    )
    .join('');

  const html = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(doc.title)} — INVORA</title>
  <style>
    body {
      margin: 0;
      padding: 28px 20px 48px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: #0B0E13;
      color: #F2EFEA;
      line-height: 1.55;
    }
    main { max-width: 640px; margin: 0 auto; }
    .mark { letter-spacing: 0.16em; text-transform: uppercase; color: #E4703A; font-size: 0.75rem; }
    h1 { font-size: 1.6rem; margin: 8px 0 6px; }
    .updated { color: #6E7683; font-size: 0.8rem; margin-bottom: 18px; }
    h2 { font-size: 1.05rem; margin: 22px 0 6px; }
    p { color: #A6AEBB; margin: 0 0 10px; }
    a { color: #F5B491; }
  </style>
</head>
<body>
  <main>
    <p class="mark">INVORA</p>
    <h1>${escapeHtml(doc.title)}</h1>
    <p class="updated">Mise à jour · ${escapeHtml(doc.updated)}</p>
    <p>${escapeHtml(doc.intro)}</p>
    ${sections}
    <p><a href="?doc=privacy">Confidentialité</a> · <a href="?doc=terms">Accord utilisateur</a></p>
  </main>
</body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=UTF-8',
      'Content-Disposition': 'inline; filename="invora-legal.html"',
      'Cache-Control': 'no-store',
      'Access-Control-Allow-Origin': '*',
    },
  });
});
