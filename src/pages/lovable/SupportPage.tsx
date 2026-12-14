import { Link } from 'react-router-dom';

const FAQ: [string, string][] = [
  [
    'Je n’arrive pas à ouvrir mon invitation',
    'Ouvrez le lien reçu sur WhatsApp depuis le téléphone qui va servir à l’entrée, puis saisissez le numéro WhatsApp sur lequel vous avez été invité. Si le lien ne fonctionne plus, demandez à l’organisateur de vous le renvoyer.',
  ],
  [
    'Comment choisir ma place ?',
    'Si l’organisateur a activé le plan de salle, la liste des places de votre zone apparaît sous votre carte d’accès. Touchez une place libre pour la réserver. Vous pouvez en changer tant que l’événement n’a pas commencé.',
  ],
  [
    'Je suis organisateur : comment régler ma facture ?',
    'Au moment de distribuer, finalisez votre récapitulatif : vous le recevez en PDF sur WhatsApp avec un lien de règlement (Wave, Orange Money, carte). La distribution se débloque automatiquement après confirmation du paiement.',
  ],
  [
    'Comment supprimer mon compte ?',
    'Dans l’app : Profil → Sécurité → Supprimer mon compte. La suppression est définitive.',
  ],
];

/** invoravenue.com/support — page de support (exigée par l’App Store). */
export default function SupportPage() {
  return (
    <main className="min-h-screen bg-[#0B0E13] text-[#F4EFE6]">
      <div className="mx-auto max-w-xl px-6 py-14 space-y-8">
        <Link to="/" className="text-sm tracking-[0.3em] font-semibold text-[#C9A45C]">
          INVORA
        </Link>
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold">Support</h1>
          <p className="text-white/70">Une question, un problème d’accès ou de paiement ? Nous répondons sous 24 h ouvrées.</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-3">
          <p className="font-semibold">Nous contacter</p>
          <a className="block text-[#C9A45C] underline" href="mailto:bonjour@invoravenue.com?subject=Support%20INVORA">
            bonjour@invoravenue.com
          </a>
          <a className="block text-[#C9A45C] underline" href="https://wa.me/221777223755">
            WhatsApp : +221 77 722 37 55
          </a>
          <p className="text-xs text-white/50">Indiquez le nom de l’événement et, si possible, une capture d’écran.</p>
        </div>

        <div className="space-y-3">
          <p className="font-semibold">Questions fréquentes</p>
          {FAQ.map(([q, a]) => (
            <details key={q} className="rounded-2xl border border-white/10 p-4">
              <summary className="cursor-pointer font-medium">{q}</summary>
              <p className="mt-2 text-sm text-white/70">{a}</p>
            </details>
          ))}
        </div>

        <footer className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-white/50 border-t border-white/10 pt-6">
          <Link to="/legal/privacy">Confidentialité</Link>
          <Link to="/legal/terms">Conditions d’utilisation</Link>
        </footer>
      </div>
    </main>
  );
}
