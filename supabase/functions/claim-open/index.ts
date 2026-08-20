/**
 * Pont HTTPS WhatsApp / SMS — deux portes :
 * 1. Récupérer ma carte ici (navigateur, sans installer l’app)
 * 2. J’ai INVORA (deep link invora://)
 *
 * Sur *.supabase.co, GET text/html est réécrit en text/plain (politique Supabase).
 * La page ne s’affiche vraiment qu’avec un domaine perso (custom domain) ou un
 * hôte HTML hors supabase.co (EXPO_PUBLIC_PUBLIC_CLAIM_URL).
 */
function htmlResponse(html: string): Response {
  return new Response(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'Access-Control-Allow-Origin': '*',
    },
  });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: { 'Access-Control-Allow-Origin': '*' },
    });
  }

  const url = new URL(req.url);
  const raw = (url.searchParams.get('ref') ?? url.searchParams.get('r') ?? '').trim();
  const ref = raw.replace(/[^\w\-.]/g, '').slice(0, 180);
  if (!ref) {
    return new Response('Lien invitation incomplet.', {
      status: 400,
      headers: { 'Content-Type': 'text/plain; charset=UTF-8' },
    });
  }

  const supabaseUrl = (Deno.env.get('SUPABASE_URL') ?? '').replace(/\/$/, '');
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
  let template = '';
  try {
    template = await Deno.readTextFile(new URL('./claim.html', import.meta.url));
  } catch {
    return new Response('Page invitation indisponible.', {
      status: 503,
      headers: { 'Content-Type': 'text/plain; charset=UTF-8' },
    });
  }

  const html = template
    .replaceAll('__SUPABASE_URL__', supabaseUrl)
    .replaceAll('__SUPABASE_ANON_KEY__', anonKey);

  return htmlResponse(html);
});
