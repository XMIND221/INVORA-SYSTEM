import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { FileText, X } from 'lucide-react';
import { RoleContextBar } from '@/components/lovable/RoleContextBar';
import { PageHeader } from '@/components/lovable/PageHeader';
import { LoadingPage } from '@/components/lovable/ui-states';
import { LOVABLE_ROUTES } from '@/lib/constants';
import { professionalService } from '@/services/professional.service';
import { useAuth } from '@/hooks/useAuth';
import {
  ESTABLISHMENT_TYPES,
  ESTABLISHMENT_TYPE_LABEL,
  type EstablishmentType,
  type PayoutMethod,
  type ProfessionalApplicationInput,
} from '@/types/professional';

const STEPS = ['Type', 'Établissement', 'Responsable', 'Justificatifs', 'Paiement', 'Envoi'] as const;

const inputClass = 'w-full p-3 bg-background border border-border rounded-lg text-sm';
const labelClass = 'text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-1 block';

export default function ProfessionalApplicationFormPage() {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [prefilled, setPrefilled] = useState(false);
  const [documents, setDocuments] = useState<{ file: File; label: string }[]>([]);

  const [type, setType] = useState<EstablishmentType>('musee');
  const [typeOther, setTypeOther] = useState('');
  const [name, setName] = useState('');
  const [publicName, setPublicName] = useState('');
  const [description, setDescription] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('Sénégal');
  const [website, setWebsite] = useState('');
  const [instagram, setInstagram] = useState('');
  const [facebook, setFacebook] = useState('');

  const [respFirstName, setRespFirstName] = useState('');
  const [respLastName, setRespLastName] = useState('');
  const [respFunction, setRespFunction] = useState('');
  const [respPhone, setRespPhone] = useState('');
  const [respEmail, setRespEmail] = useState('');

  const [payoutMethod, setPayoutMethod] = useState<PayoutMethod | ''>('');
  const [payoutContact, setPayoutContact] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) return;
    void professionalService.myApplication().then((app) => {
      if (!app || prefilled) return;
      setType(app.establishmentType);
      setTypeOther(app.establishmentTypeOther ?? '');
      setName(app.establishmentName);
      setPublicName(app.establishmentPublicName ?? '');
      setDescription(app.description ?? '');
      setPhone(app.phone);
      setEmail(app.email);
      setAddress(app.address);
      setCity(app.city);
      setCountry(app.country);
      setWebsite(app.website ?? '');
      setInstagram(app.socialLinks.instagram ?? '');
      setFacebook(app.socialLinks.facebook ?? '');
      setRespFirstName(app.respFirstName);
      setRespLastName(app.respLastName);
      setRespFunction(app.respFunction ?? '');
      setRespPhone(app.respPhone);
      setRespEmail(app.respEmail);
      setPayoutMethod(app.payoutMethod ?? '');
      setPayoutContact(app.payoutContact ?? '');
      setPrefilled(true);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  if (authLoading) {
    return (
      <div className="pb-4 px-6">
        <LoadingPage label="Chargement…" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to={`${LOVABLE_ROUTES.auth}?redirect=${encodeURIComponent(LOVABLE_ROUTES.professionnelDemande)}`}
        replace
      />
    );
  }

  const handleSubmit = async () => {
    setError(null);
    setSubmitting(true);
    try {
      const input: ProfessionalApplicationInput = {
        establishmentType: type,
        establishmentTypeOther: type === 'autre' ? typeOther : undefined,
        establishmentName: name,
        establishmentPublicName: publicName || undefined,
        description: description || undefined,
        phone,
        email,
        address,
        city,
        country,
        website: website || undefined,
        socialLinks: {
          ...(instagram ? { instagram } : {}),
          ...(facebook ? { facebook } : {}),
        },
        respFirstName,
        respLastName,
        respFunction: respFunction || undefined,
        respPhone,
        respEmail,
        payoutMethod: payoutMethod || undefined,
        payoutContact: payoutContact || undefined,
      };
      const application = await professionalService.submit(input);

      for (const doc of documents) {
        try {
          await professionalService.uploadDocument(application.id, application.organizerId, doc.file, doc.label);
        } catch {
          // Un justificatif en échec ne doit pas bloquer l'envoi de la demande déjà enregistrée.
        }
      }

      navigate(LOVABLE_ROUTES.professionnel, { replace: true });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur inconnue');
    } finally {
      setSubmitting(false);
    }
  };

  const canNext = (() => {
    if (step === 0) return type !== 'autre' || typeOther.trim().length > 1;
    if (step === 1) return name.trim().length > 1 && phone && email && address && city;
    if (step === 2) return respFirstName && respLastName && respPhone && respEmail;
    return true;
  })();

  return (
    <div className="pb-4">
      <RoleContextBar location="Demande professionnelle" />
      <div className="px-6">
        <PageHeader
          eyebrow={`Étape ${step + 1}/${STEPS.length} · ${STEPS[step]}`}
          title={
            <>
              Devenir
              <br />
              <span className="font-serif italic">professionnel.</span>
            </>
          }
          description="Inscription 0 F · profil 0 F · présence gratuite. INVORA se rémunère sur les transactions. Votre demande est examinée avant publication."
        />

        {step === 0 && (
          <div className="space-y-3">
            <p className={labelClass}>Type d'établissement</p>
            <div className="grid grid-cols-2 gap-2">
              {ESTABLISHMENT_TYPES.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setType(t)}
                  className={`p-3 rounded-xl border text-xs text-left ${
                    type === t ? 'border-foreground bg-surface-2' : 'border-border'
                  }`}
                >
                  {ESTABLISHMENT_TYPE_LABEL[t]}
                </button>
              ))}
            </div>
            {type === 'autre' && (
              <input
                value={typeOther}
                onChange={(e) => setTypeOther(e.target.value)}
                placeholder="Précisez le type d'établissement"
                className={inputClass}
              />
            )}
          </div>
        )}

        {step === 1 && (
          <div className="space-y-3">
            <div>
              <p className={labelClass}>Nom officiel</p>
              <input value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
            </div>
            <div>
              <p className={labelClass}>Nom public (affiché aux visiteurs)</p>
              <input value={publicName} onChange={(e) => setPublicName(e.target.value)} className={inputClass} placeholder={name || '—'} />
            </div>
            <div>
              <p className={labelClass}>Description</p>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} className={inputClass} rows={3} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <p className={labelClass}>Téléphone pro</p>
                <input value={phone} onChange={(e) => setPhone(e.target.value)} className={inputClass} />
              </div>
              <div>
                <p className={labelClass}>Email pro</p>
                <input value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} type="email" />
              </div>
            </div>
            <div>
              <p className={labelClass}>Adresse</p>
              <input value={address} onChange={(e) => setAddress(e.target.value)} className={inputClass} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <p className={labelClass}>Ville</p>
                <input value={city} onChange={(e) => setCity(e.target.value)} className={inputClass} />
              </div>
              <div>
                <p className={labelClass}>Pays</p>
                <input value={country} onChange={(e) => setCountry(e.target.value)} className={inputClass} />
              </div>
            </div>
            <div>
              <p className={labelClass}>Site web (optionnel)</p>
              <input value={website} onChange={(e) => setWebsite(e.target.value)} className={inputClass} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <p className={labelClass}>Instagram (optionnel)</p>
                <input value={instagram} onChange={(e) => setInstagram(e.target.value)} className={inputClass} />
              </div>
              <div>
                <p className={labelClass}>Facebook (optionnel)</p>
                <input value={facebook} onChange={(e) => setFacebook(e.target.value)} className={inputClass} />
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <p className={labelClass}>Prénom</p>
                <input value={respFirstName} onChange={(e) => setRespFirstName(e.target.value)} className={inputClass} />
              </div>
              <div>
                <p className={labelClass}>Nom</p>
                <input value={respLastName} onChange={(e) => setRespLastName(e.target.value)} className={inputClass} />
              </div>
            </div>
            <div>
              <p className={labelClass}>Fonction (optionnel)</p>
              <input value={respFunction} onChange={(e) => setRespFunction(e.target.value)} className={inputClass} placeholder="Directeur, gérant…" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <p className={labelClass}>Téléphone</p>
                <input value={respPhone} onChange={(e) => setRespPhone(e.target.value)} className={inputClass} />
              </div>
              <div>
                <p className={labelClass}>Email</p>
                <input value={respEmail} onChange={(e) => setRespEmail(e.target.value)} className={inputClass} type="email" />
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground">
              Selon votre type de structure : document d'identification, justificatif d'existence,
              ou tout document permettant de vérifier votre autorité à représenter cet
              établissement. Ces documents restent privés — seule l'équipe INVORA peut les
              consulter, jamais les visiteurs.
            </p>
            <label className="block w-full p-4 rounded-xl border border-dashed border-border text-center text-xs text-muted-foreground cursor-pointer">
              <input
                type="file"
                accept="application/pdf,image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setDocuments((docs) => [...docs, { file, label: file.name }]);
                  e.target.value = '';
                }}
              />
              + Ajouter un justificatif
            </label>
            {documents.length > 0 && (
              <ul className="space-y-2">
                {documents.map((doc, i) => (
                  <li
                    key={`${doc.file.name}-${i}`}
                    className="flex items-center gap-2 p-3 rounded-lg bg-surface border border-border"
                  >
                    <FileText className="size-4 shrink-0 text-muted-foreground" />
                    <input
                      value={doc.label}
                      onChange={(e) =>
                        setDocuments((docs) =>
                          docs.map((d, di) => (di === i ? { ...d, label: e.target.value } : d)),
                        )
                      }
                      className="flex-1 min-w-0 bg-transparent text-xs outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setDocuments((docs) => docs.filter((_, di) => di !== i))}
                      className="shrink-0 text-muted-foreground"
                    >
                      <X className="size-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {step === 4 && (
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground">
              Nous ne collectons pas vos coordonnées bancaires complètes ici. Indiquez simplement
              un moyen de règlement de vos retraits — les détails seront confirmés séparément par
              l'équipe INVORA avant votre premier retrait.
            </p>
            <p className={labelClass}>Moyen de retrait</p>
            <div className="flex gap-2">
              {(['mobile_money', 'bank_transfer', 'other'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setPayoutMethod(m)}
                  className={`flex-1 p-3 rounded-xl border text-xs ${
                    payoutMethod === m ? 'border-foreground bg-surface-2' : 'border-border'
                  }`}
                >
                  {m === 'mobile_money' ? 'Mobile Money' : m === 'bank_transfer' ? 'Virement bancaire' : 'Autre'}
                </button>
              ))}
            </div>
            <div>
              <p className={labelClass}>Contact associé (numéro, IBAN partiel, etc.)</p>
              <input value={payoutContact} onChange={(e) => setPayoutContact(e.target.value)} className={inputClass} />
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-3">
            <div className="p-4 rounded-xl bg-surface border border-border text-sm space-y-1">
              <p className="font-medium">{publicName || name}</p>
              <p className="text-xs text-muted-foreground">{ESTABLISHMENT_TYPE_LABEL[type]}{type === 'autre' ? ` — ${typeOther}` : ''}</p>
              <p className="text-xs text-muted-foreground">{address}, {city}, {country}</p>
              <p className="text-xs text-muted-foreground">{phone} · {email}</p>
              <p className="text-xs text-muted-foreground mt-2">Responsable : {respFirstName} {respLastName} · {respPhone}</p>
            </div>
            <label className="flex items-start gap-2 text-xs text-muted-foreground">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="mt-0.5"
              />
              J'accepte les conditions générales d'utilisation professionnelles d'INVORA et certifie
              l'exactitude des informations fournies.
            </label>
            {error && <p className="text-xs text-destructive">{error}</p>}
          </div>
        )}

        <div className="flex gap-2 mt-8">
          {step > 0 && (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="flex-1 py-3 rounded-xl border border-border text-sm"
            >
              Retour
            </button>
          )}
          {step < STEPS.length - 1 ? (
            <button
              type="button"
              disabled={!canNext}
              onClick={() => setStep((s) => s + 1)}
              className="flex-1 py-3 rounded-xl bg-primary text-primary-foreground text-sm disabled:opacity-40"
            >
              Continuer
            </button>
          ) : (
            <button
              type="button"
              disabled={!acceptedTerms || submitting}
              onClick={() => void handleSubmit()}
              className="flex-1 py-3 rounded-xl bg-primary text-primary-foreground text-sm disabled:opacity-40"
            >
              {submitting ? 'Envoi…' : 'Envoyer ma demande'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
