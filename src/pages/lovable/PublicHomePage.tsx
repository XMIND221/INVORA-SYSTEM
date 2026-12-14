import { Link } from 'react-router-dom';
import { webStoreUrls } from '@/lib/invora-app-open';

/** invoravenue.com — vitrine publique (ce que voit un visiteur, ou Apple lors de la revue). */
export default function PublicHomePage() {
  const { ios, android } = webStoreUrls();
  return (
    <main className="min-h-screen bg-[#0B0E13] text-[#F4EFE6]">
      <div className="mx-auto max-w-xl px-6 py-14 space-y-12">
        <header className="flex items-center justify-between">
          <img src="/brand/invora-typo-nuit.png" alt="INVORA" className="block w-auto" style={{ height: 16 }} />
          <Link to="/support" className="text-sm text-white/70 hover:text-white">
            Support
          </Link>
        </header>

        <section className="space-y-4">
          <h1 className="text-4xl leading-tight font-semibold">
            Les accès de vos événements, <span className="text-[#C9A45C]">en un QR.</span>
          </h1>
          <p className="text-white/70">
            INVORA permet aux organisateurs de créer leurs événements, d’envoyer des invitations et des billets par
            WhatsApp, de gérer le placement des invités et de contrôler les entrées avec leurs agents scanner.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            {ios ? (
              <a href={ios} className="rounded-xl bg-[#C9A45C] px-5 py-3 font-semibold text-[#0B0E13]">
                Télécharger sur l’App Store
              </a>
            ) : null}
            {android ? (
              <a href={android} className="rounded-xl border border-[#C9A45C] px-5 py-3 font-semibold text-[#C9A45C]">
                Disponible sur Google Play
              </a>
            ) : null}
            {!ios && !android ? (
              <span className="rounded-xl border border-white/15 px-5 py-3 text-sm text-white/70">
                Application bientôt disponible sur l’App Store et Google Play
              </span>
            ) : null}
          </div>
        </section>

        <section className="grid gap-4">
          {[
            ['Invitez', 'Invitations personnelles envoyées sur WhatsApp, avec carte d’accès et QR sécurisé.'],
            ['Placez', 'Vos invités choisissent leur place sur le plan de salle, depuis leur invitation.'],
            ['Contrôlez', 'Vos agents scannent les QR à l’entrée, même avec une connexion faible.'],
          ].map(([title, text]) => (
            <div key={title} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
              <p className="font-semibold">{title}</p>
              <p className="text-sm text-white/65 mt-1">{text}</p>
            </div>
          ))}
        </section>

        <section className="rounded-2xl border border-white/10 p-5 space-y-2">
          <p className="font-semibold">Vous avez reçu une invitation ?</p>
          <p className="text-sm text-white/65">
            Ouvrez le lien reçu sur WhatsApp : votre carte d’accès s’affiche directement, sans compte.
          </p>
        </section>

        <footer className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-white/50 border-t border-white/10 pt-6">
          <Link to="/legal/privacy">Confidentialité</Link>
          <Link to="/legal/terms">Conditions d’utilisation</Link>
          <Link to="/support">Support</Link>
          <a href="mailto:bonjour@invoravenue.com">bonjour@invoravenue.com</a>
        </footer>
      </div>
    </main>
  );
}
