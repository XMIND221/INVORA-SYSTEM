import { useState } from 'react';
import { View } from 'react-native';
import {
  AdminAsync,
  AdminButton,
  AdminEmpty,
  AdminItem,
  AdminSearch,
  AdminSegments,
  AdminStatus,
  fmtDate,
  fmtInt,
  str,
  useAdmin,
  useAdminLoad,
  useDebounced,
} from '@/components/admin/AdminKit';
import { createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import {
  listOrganizers,
  listProfessionalApplications,
  listUsers,
  requestApplicationCompletion,
  reviewProfessionalApplication,
  setUserStatus,
  type ConsoleCounters,
  type ProStatus,
  type Row,
} from '@/services/platform-admin.service';

const ROLE: Record<string, string> = {
  organizer: 'Organisateur',
  organisateur: 'Organisateur',
  visitor: 'Visiteur',
  visiteur: 'Visiteur',
  guest: 'Invité',
  partner: 'Partenaire',
  admin: 'Administrateur',
  staff: 'Équipe',
};

function roleLabel(raw: unknown): string {
  const key = String(raw ?? '').toLowerCase();
  return ROLE[key] ?? (key ? key : 'Rôle non défini');
}

function UserActions({ row, onDone }: { row: Row; onDone: () => void }) {
  const { act } = useAdmin();
  const id = String(row.id ?? '');
  const name = str(row, 'fullName', 'email') || 'ce compte';
  if (!id) return null;
  if (String(row.accountStatus) === 'suspended') {
    return (
      <AdminButton
        label="Réactiver"
        tone="success"
        icon="refresh"
        onPress={() =>
          void act({
            title: 'Réactiver ce compte ?',
            message: `${name} pourra de nouveau se connecter et utiliser INVORA.`,
            confirmLabel: 'Réactiver',
            success: 'Le compte est réactivé.',
            run: () => setUserStatus(id, 'active'),
          }).then((ok) => ok && onDone())
        }
      />
    );
  }
  return (
    <AdminButton
      label="Suspendre"
      tone="danger"
      icon="ban-outline"
      onPress={() =>
        void act({
          title: 'Suspendre ce compte ?',
          message: `${name} ne pourra plus utiliser INVORA tant que le compte reste suspendu. L’action est enregistrée dans les journaux.`,
          confirmLabel: 'Suspendre',
          tone: 'danger',
          success: 'Le compte est suspendu.',
          run: () => setUserStatus(id, 'suspended'),
        }).then((ok) => ok && onDone())
      }
    />
  );
}

type UserFilter = 'all' | 'active' | 'suspended';

export function AdminUsersSection({ counters }: { counters: ConsoleCounters | null }) {
  useTheme();
  const [filter, setFilter] = useState<UserFilter>('all');
  const [query, setQuery] = useState('');
  const search = useDebounced(query);
  const load = useAdminLoad(() => listUsers(filter === 'all' ? null : filter, search), [filter, search]);

  return (
    <View style={styles.wrap}>
      <AdminSegments
        value={filter}
        onChange={setFilter}
        items={[
          { id: 'all', label: 'Tous', count: counters?.users.total },
          { id: 'active', label: 'Actifs', count: counters?.users.active },
          { id: 'suspended', label: 'Suspendus', count: counters?.users.suspended },
        ]}
      />
      <AdminSearch value={query} onChange={setQuery} placeholder="Nom, e-mail ou téléphone" />
      <AdminAsync
        load={load}
        isEmpty={(page) => page.rows.length === 0}
        empty={{ title: 'Aucun compte', hint: search ? 'Aucun résultat pour cette recherche.' : 'Aucun compte dans cette catégorie.', icon: 'people-outline' }}
      >
        {(page) => (
          <View style={styles.list}>
            {page.rows.map((row) => (
              <AdminItem
                key={String(row.id)}
                title={str(row, 'fullName') || 'Sans nom'}
                subtitle={[str(row, 'email'), str(row, 'phone')].filter(Boolean).join(' · ')}
                status={<AdminStatus value={row.accountStatus} />}
                lines={[
                  `${roleLabel(row.primaryRole)} · ${fmtInt(row.eventsCount)} événement(s) · ${fmtInt(row.creditBalance)} crédit(s)`,
                  `Inscrit le ${fmtDate(row.createdAt)}`,
                ]}
              >
                <UserActions row={row} onDone={() => void load.reload()} />
              </AdminItem>
            ))}
          </View>
        )}
      </AdminAsync>
    </View>
  );
}

export function AdminOrganizersSection() {
  useTheme();
  const [query, setQuery] = useState('');
  const search = useDebounced(query);
  const load = useAdminLoad(() => listOrganizers(search), [search]);

  return (
    <View style={styles.wrap}>
      <AdminSearch value={query} onChange={setQuery} placeholder="Rechercher un organisateur" />
      <AdminAsync
        load={load}
        isEmpty={(page) => page.rows.length === 0}
        empty={{ title: 'Aucun organisateur', hint: 'Un organisateur apparaît dès son premier événement ou son premier dossier établissement.', icon: 'briefcase-outline' }}
      >
        {(page) => (
          <View style={styles.list}>
            {page.rows.map((row) => (
              <AdminItem
                key={String(row.id)}
                title={str(row, 'fullName', 'email') || 'Sans nom'}
                subtitle={[str(row, 'email'), str(row, 'phone')].filter(Boolean).join(' · ')}
                status={<AdminStatus value={row.accountStatus} />}
                lines={[
                  `${fmtInt(row.eventsCount)} événement(s), dont ${fmtInt(row.activeEventsCount)} actif(s)`,
                  row.establishmentName
                    ? `Établissement : ${str(row, 'establishmentName')} (${String(row.proStatus ? statusLabel(row.proStatus) : '—')})`
                    : 'Aucun dossier établissement',
                  row.lastEventAt ? `Dernier événement créé le ${fmtDate(row.lastEventAt)}` : null,
                ]}
              >
                <UserActions row={row} onDone={() => void load.reload()} />
              </AdminItem>
            ))}
          </View>
        )}
      </AdminAsync>
    </View>
  );
}

function statusLabel(raw: unknown): string {
  switch (String(raw)) {
    case 'pending':
      return 'en attente';
    case 'approved':
      return 'validé';
    case 'suspended':
      return 'suspendu';
    case 'rejected':
      return 'rejeté';
    default:
      return String(raw ?? '');
  }
}

const ESTABLISHMENT_TYPE: Record<string, string> = {
  musee: 'Musée',
  institution_culturelle: 'Institution culturelle',
  galerie: 'Galerie',
  parc: 'Parc',
  parc_animalier: 'Parc animalier',
  parc_attractions: 'Parc d’attractions',
  exposition: 'Exposition',
  site_touristique: 'Site touristique',
  centre_culturel: 'Centre culturel',
  salle_espace_loisirs: 'Salle / espace de loisirs',
  salle_theatre: 'Salle de théâtre',
  complexe_sportif: 'Complexe sportif',
  hotel: 'Hôtel',
  conference: 'Conférence',
  foire: 'Foire',
  autre: 'Autre',
};

export function AdminEstablishmentsSection({
  counters,
  onChanged,
}: {
  counters: ConsoleCounters | null;
  onChanged: () => void;
}) {
  useTheme();
  const { act } = useAdmin();
  const [status, setStatus] = useState<ProStatus>('pending');
  const [query, setQuery] = useState('');
  const load = useAdminLoad(() => listProfessionalApplications(status), [status]);
  const needle = query.trim().toLowerCase();

  function done() {
    void load.reload();
    onChanged();
  }

  return (
    <View style={styles.wrap}>
      <AdminSegments
        value={status}
        onChange={setStatus}
        items={[
          { id: 'pending', label: 'Demandes', count: counters?.professionals.pending, alert: true },
          { id: 'approved', label: 'Validés', count: counters?.professionals.approved },
          { id: 'suspended', label: 'Suspendus', count: counters?.professionals.suspended },
          { id: 'rejected', label: 'Rejetés', count: counters?.professionals.rejected },
        ]}
      />
      <AdminSearch value={query} onChange={setQuery} placeholder="Nom, ville ou responsable" />
      <AdminAsync
        load={load}
        isEmpty={(rows) => rows.length === 0}
        empty={{
          title: status === 'pending' ? 'Aucune demande en attente' : 'Aucun établissement ici',
          hint: status === 'pending' ? 'Les nouveaux dossiers apparaîtront ici.' : undefined,
          icon: 'business-outline',
        }}
      >
        {(rows) => {
          const filtered = needle
            ? rows.filter((row) =>
                [row.establishment_name, row.establishment_public_name, row.city, row.resp_first_name, row.resp_last_name, row.email]
                  .map((v) => String(v ?? '').toLowerCase())
                  .some((v) => v.includes(needle)),
              )
            : rows;
          return (
            <View style={styles.list}>
              {filtered.map((row) => {
                const id = String(row.id);
                const name = str(row, 'establishment_public_name', 'establishment_name') || 'Établissement';
                const type =
                  String(row.establishment_type) === 'autre'
                    ? str(row, 'establishment_type_other') || 'Autre'
                    : ESTABLISHMENT_TYPE[String(row.establishment_type)] ?? str(row, 'establishment_type');
                const resp = [str(row, 'resp_first_name'), str(row, 'resp_last_name')].filter(Boolean).join(' ');
                return (
                  <AdminItem
                    key={id}
                    title={name}
                    subtitle={[type, str(row, 'city'), str(row, 'country')].filter(Boolean).join(' · ')}
                    status={<AdminStatus value={row.status} />}
                    lines={[
                      resp ? `Responsable : ${resp}${row.resp_function ? `, ${str(row, 'resp_function')}` : ''}` : null,
                      [str(row, 'resp_phone', 'phone'), str(row, 'resp_email', 'email')].filter(Boolean).join(' · ') || null,
                      row.address ? `Adresse : ${str(row, 'address')}` : null,
                      row.payout_method ? `Versements : ${str(row, 'payout_method')} ${str(row, 'payout_contact')}` : 'Moyen de versement non renseigné',
                      `Déposé le ${fmtDate(row.created_at)}${row.reviewed_at ? ` · examiné le ${fmtDate(row.reviewed_at)}` : ''}`,
                      row.rejection_reason ? `Motif du rejet : ${str(row, 'rejection_reason')}` : null,
                    ]}
                  >
                    {status === 'pending' ? (
                      <>
                        <AdminButton
                          label="Valider"
                          icon="checkmark"
                          onPress={() =>
                            void act({
                              title: `Valider « ${name} » ?`,
                              message: 'L’établissement passe en offre Pro active et peut publier son lieu.',
                              confirmLabel: 'Valider',
                              success: 'Établissement validé.',
                              run: () => reviewProfessionalApplication(id, 'approved'),
                            }).then((ok) => ok && done())
                          }
                        />
                        <AdminButton
                          label="Compléter"
                          tone="ghost"
                          icon="create-outline"
                          onPress={() =>
                            void act({
                              title: 'Demander des compléments',
                              message: `Un ticket support sera ouvert pour ${resp || 'le responsable'} avec votre message. Le dossier reste en attente.`,
                              confirmLabel: 'Envoyer la demande',
                              input: {
                                label: 'Pièces ou informations manquantes',
                                placeholder: 'Ex. : merci d’ajouter une photo de la façade et le registre de commerce.',
                                required: true,
                                minLength: 10,
                              },
                              success: 'La demande de compléments est envoyée (ticket support créé).',
                              run: (text) => requestApplicationCompletion(row, text),
                            }).then((ok) => ok && onChanged())
                          }
                        />
                        <AdminButton
                          label="Rejeter"
                          tone="danger"
                          icon="close"
                          onPress={() =>
                            void act({
                              title: `Rejeter « ${name} » ?`,
                              message: 'Le motif est communiqué au demandeur.',
                              confirmLabel: 'Rejeter',
                              tone: 'danger',
                              input: { label: 'Motif du rejet', placeholder: 'Pourquoi ce dossier est refusé', required: true, minLength: 3 },
                              success: 'Dossier rejeté.',
                              run: (text) => reviewProfessionalApplication(id, 'rejected', text),
                            }).then((ok) => ok && done())
                          }
                        />
                      </>
                    ) : null}
                    {status === 'approved' ? (
                      <AdminButton
                        label="Suspendre"
                        tone="danger"
                        icon="pause"
                        onPress={() =>
                          void act({
                            title: `Suspendre « ${name} » ?`,
                            message: 'Son lieu public repasse en privé (brouillon) jusqu’à réactivation.',
                            confirmLabel: 'Suspendre',
                            tone: 'danger',
                            success: 'Établissement suspendu.',
                            run: () => reviewProfessionalApplication(id, 'suspended'),
                          }).then((ok) => ok && done())
                        }
                      />
                    ) : null}
                    {status === 'suspended' ? (
                      <AdminButton
                        label="Réactiver"
                        tone="success"
                        icon="refresh"
                        onPress={() =>
                          void act({
                            title: `Réactiver « ${name} » ?`,
                            message: 'L’offre Pro redevient active. Le lieu reste à republier par l’établissement.',
                            confirmLabel: 'Réactiver',
                            success: 'Établissement réactivé.',
                            run: () => reviewProfessionalApplication(id, 'approved'),
                          }).then((ok) => ok && done())
                        }
                      />
                    ) : null}
                  </AdminItem>
                );
              })}
              {filtered.length === 0 ? (
                <AdminEmpty title="Aucun résultat" hint="Aucun dossier ne correspond à cette recherche." icon="search-outline" />
              ) : null}
            </View>
          );
        }}
      </AdminAsync>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: 12 },
  list: { gap: 8 },
}));
