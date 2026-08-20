/**
 * Pages de retour PayTech (HTTPS obligatoire).
 * Affiche une page lisible puis tente d'ouvrir l'app INVORA.
 */
Deno.serve((req) => {
  const url = new URL(req.url);
  const mode = url.searchParams.get('mode') === 'cancel' ? 'cancel' : 'success';
  const tx = url.searchParams.get('tx')?.trim() ?? '';
  const txQuery = tx ? `?tx=${encodeURIComponent(tx)}` : '';
  const deepLink =
    mode === 'success'
      ? `invora://credits/purchase/success${txQuery}`
      : `invora://credits/purchase/cancel${txQuery}`;

  const isSuccess = mode === 'success';
  const title = isSuccess ? 'Paiement reussi' : 'Paiement annule';
  const message = isSuccess
    ? 'Vos credits seront ajoutes automatiquement sous quelques secondes.'
    : 'Aucun debit na ete effectue.';
  const hint =
    'Fermez cette page et retournez dans l application INVORA. Si l ouverture automatique ne fonctionne pas, utilisez le bouton ci-dessous.';

  const html = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
  <title>${title} - INVORA</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: #1a1a1f;
      color: #fafafa;
    }
    main {
      width: 100%;
      max-width: 400px;
      text-align: center;
      padding: 28px 22px;
      border-radius: 20px;
      border: 1px solid rgba(255,255,255,0.1);
      background: #212128;
    }
    .icon {
      width: 56px;
      height: 56px;
      margin: 0 auto 16px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 28px;
      background: ${isSuccess ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.15)'};
      color: ${isSuccess ? '#22c55e' : '#ef4444'};
    }
    h1 { font-size: 1.35rem; margin: 0 0 12px; }
    p { color: #9ca3af; line-height: 1.55; margin: 0 0 10px; font-size: 0.95rem; }
    .hint { font-size: 0.82rem; margin-top: 14px; }
    a.btn {
      display: inline-block;
      margin-top: 18px;
      padding: 14px 20px;
      border-radius: 12px;
      background: #d4af37;
      color: #1a1028;
      text-decoration: none;
      font-weight: 700;
      font-size: 0.95rem;
    }
  </style>
</head>
<body>
  <main>
    <div class="icon">${isSuccess ? '&#10003;' : '&#10007;'}</div>
    <h1>${title}</h1>
    <p>${message}</p>
    <p class="hint">${hint}</p>
    <a class="btn" href="${deepLink}">Ouvrir INVORA</a>
  </main>
  <script>
    setTimeout(function () {
      window.location.href = ${JSON.stringify(deepLink)};
    }, 800);
  </script>
</body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=UTF-8',
      'Content-Disposition': 'inline; filename="invora-payment-return.html"',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'no-store',
    },
  });
});
