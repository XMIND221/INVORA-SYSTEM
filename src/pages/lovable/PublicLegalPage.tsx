import { Link, useParams } from 'react-router-dom';
import { legalDocument } from '../../../supabase/functions/_shared/legal-docs';

export default function PublicLegalPage() {
  const { docId } = useParams<{ docId?: string }>();
  const doc = legalDocument(docId === 'terms' ? 'terms' : 'privacy');
  if (!doc) return null;

  return (
    <main className="min-h-screen bg-background text-foreground px-6 py-12">
      <div className="max-w-xl mx-auto">
        <img src="/brand/invora-typo-nuit.png" alt="INVORA" className="block w-auto mb-2" style={{ height: 13 }} />
        <h1 className="font-serif italic text-3xl">{doc.title}</h1>
        <p className="text-xs text-muted-foreground mt-2">Mise à jour · {doc.updated}</p>
        <p className="text-sm leading-relaxed mt-6">{doc.intro}</p>
        {doc.sections.map((section) => (
          <section key={section.heading} className="mt-6">
            <h2 className="text-base font-medium">{section.heading}</h2>
            <p className="text-sm text-muted-foreground leading-relaxed mt-2">{section.body}</p>
          </section>
        ))}
        <p className="text-sm mt-10">
          <Link className="underline" to="/legal/privacy">
            Confidentialité
          </Link>
          {' · '}
          <Link className="underline" to="/legal/terms">
            Accord utilisateur
          </Link>
          {' · '}
          <a className="underline" href="mailto:bonjour@invoravenue.com">
            bonjour@invoravenue.com
          </a>
        </p>
      </div>
    </main>
  );
}
