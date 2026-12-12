import { useState } from 'react';
import { Text, View } from 'react-native';
import {
  AdminAsync,
  AdminButton,
  AdminItem,
  AdminKpis,
  AdminSearch,
  AdminSegments,
  AdminStatus,
  fmtDate,
  fmtFcfa,
  fmtInt,
  str,
  useAdmin,
  useAdminLoad,
  useDebounced,
} from '@/components/admin/AdminKit';
import { colors, fonts, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import {
  listReferralApplications,
  listReferralPartners,
  reviewReferralApplication,
  setReferralPartnerActive,
  setReferralPayoutVerified,
  type ConsoleCounters,
  type ReferralAppStatus,
  type Row,
} from '@/services/platform-admin.service';
import type { AdminGo } from '@/components/admin/sections/types';

function fullName(row: Row): string {
  return [str(row, 'first_name'), str(row, 'last_name')].filter(Boolean).join(' ');
}

export function AdminReferralApplicationsSection({
  counters,
  onChanged,
}: {
  counters: ConsoleCounters | null;
  onChanged: () => void;
}) {
  useTheme();
  const { act } = useAdmin();
  const [status, setStatus] = useState<ReferralAppStatus>('pending');
  const [query, setQuery] = useState('');
  const search = useDebounced(query);
  const load = useAdminLoad(() => listReferralApplications(status, search), [status, search]);

  function done() {
    void load.reload();
    onChanged();
  }

  return (
    <View style={styles.wrap}>
      <Text style={styles.note}>
        Un partenaire reçoit un code de parrainage sur les achats de crédits. Ses gains se retirent à
        partir de 10 000 F.
      </Text>
      <AdminSegments
        value={status}
        onChange={setStatus}
        items={[
          { id: 'pending', label: 'En attente', count: counters?.referral.applicationsPending, alert: true },
          { id: 'approved', label: 'Acceptées', count: counters?.referral.applicationsApproved },
          { id: 'rejected', label: 'Refusées', count: counters?.referral.applicationsRejected },
        ]}
      />
      <AdminSearch value={query} onChange={setQuery} placeholder="Activité, ville, nom, e-mail ou code" />
      <AdminAsync
        load={load}
        isEmpty={(rows) => rows.length === 0}
        empty={{
          title: status === 'pending' ? 'Aucune candidature en attente' : 'Aucune candidature',
          icon: 'hand-left-outline',
        }}
      >
        {(rows) => (
          <View style={styles.list}>
            {rows.map((row) => {
              const id = String(row.id);
              const name = str(row, 'activity_name') || fullName(row) || 'Candidature';
              return (
                <AdminItem
                  key={id}
                  title={name}
                  subtitle={[str(row, 'category'), str(row, 'activity_city')].filter(Boolean).join(' · ')}
                  status={<AdminStatus value={row.status} />}
                  lines={[
                    fullName(row) ? `Contact : ${fullName(row)}` : null,
                    [str(row, 'phone'), str(row, 'email')].filter(Boolean).join(' · ') || null,
                    row.payout_method ? `Versements : ${str(row, 'payout_method')} ${str(row, 'payout_contact')}` : null,
                    row.proof_note ? `Justificatif : ${str(row, 'proof_note')}` : null,
                    row.partner_code ? `Code partenaire : ${str(row, 'partner_code')}` : null,
                    `Reçue le ${fmtDate(row.created_at)}`,
                    row.rejection_reason ? `Motif du refus : ${str(row, 'rejection_reason')}` : null,
                  ]}
                >
                  {status === 'pending' ? (
                    <>
                      <AdminButton
                        label="Accepter"
                        icon="checkmark"
                        onPress={() =>
                          void act({
                            title: `Accepter « ${name} » ?`,
                            message: 'Un code de parrainage est créé pour ce partenaire.',
                            confirmLabel: 'Accepter',
                            success: 'Partenaire accepté.',
                            run: () => reviewReferralApplication(id, 'approved'),
                          }).then((ok) => ok && done())
                        }
                      />
                      <AdminButton
                        label="Refuser"
                        tone="danger"
                        icon="close"
                        onPress={() =>
                          void act({
                            title: `Refuser « ${name} » ?`,
                            confirmLabel: 'Refuser',
                            tone: 'danger',
                            input: { label: 'Motif du refus', required: true, minLength: 3 },
                            success: 'Candidature refusée.',
                            run: (text) => reviewReferralApplication(id, 'rejected', text),
                          }).then((ok) => ok && done())
                        }
                      />
                    </>
                  ) : null}
                </AdminItem>
              );
            })}
          </View>
        )}
      </AdminAsync>
    </View>
  );
}

export function AdminPartnersSection({ counters, go }: { counters: ConsoleCounters | null; go: AdminGo }) {
  useTheme();
  const { act } = useAdmin();
  const [query, setQuery] = useState('');
  const search = useDebounced(query);
  const load = useAdminLoad(() => listReferralPartners(search), [search]);

  return (
    <View style={styles.wrap}>
      {counters ? (
        <AdminKpis
          columns={3}
          items={[
            { label: 'Partenaires', value: fmtInt(counters.referral.partners) },
            { label: 'Actifs', value: fmtInt(counters.referral.partnersActive), tone: 'success' },
            {
              label: 'Retraits à traiter',
              value: fmtInt(counters.payouts.todo),
              hint: 'tous bénéficiaires',
              onPress: () => go('finance', 'retraits'),
            },
          ]}
        />
      ) : null}
      <AdminSearch value={query} onChange={setQuery} placeholder="Code, activité, e-mail" />
      <AdminAsync
        load={load}
        isEmpty={(rows) => rows.length === 0}
        empty={{ title: 'Aucun partenaire', hint: 'Les candidatures acceptées apparaissent ici.', icon: 'people-outline' }}
      >
        {(rows) => (
          <View style={styles.list}>
            {rows.map((row) => {
              const id = String(row.id);
              const wallet = (row.wallet && typeof row.wallet === 'object' ? row.wallet : {}) as Row;
              const active = Boolean(row.is_active);
              const verified = Boolean(row.payout_verified);
              const name = str(row, 'activity_name') || fullName(row) || str(row, 'code');
              return (
                <AdminItem
                  key={id}
                  title={name}
                  subtitle={[`Code ${str(row, 'code')}`, str(row, 'category'), str(row, 'activity_city')].filter(Boolean).join(' · ')}
                  status={<AdminStatus label={active ? 'Actif' : 'Désactivé'} tone={active ? 'success' : 'danger'} />}
                  lines={[
                    `${fmtInt(row.clients)} client(s) parrainé(s) · niveau ${str(row, 'status_tier') || '—'}`,
                    `Gagné ${fmtFcfa(wallet.earnedFcfa)} · disponible ${fmtFcfa(wallet.availableFcfa)} · en attente ${fmtFcfa(wallet.pendingFcfa)} · retiré ${fmtFcfa(wallet.withdrawnFcfa)}`,
                    `Versements : ${[str(row, 'payout_method'), str(row, 'payout_contact')].filter(Boolean).join(' ') || 'non renseignés'}${verified ? ' (vérifiés)' : ' (non vérifiés)'}`,
                    [str(row, 'phone'), str(row, 'email')].filter(Boolean).join(' · ') || null,
                  ]}
                >
                  <AdminButton
                    label={verified ? 'Retirer la vérification' : 'Vérifier les coordonnées'}
                    tone={verified ? 'ghost' : 'success'}
                    icon="shield-checkmark-outline"
                    onPress={() =>
                      void act({
                        title: verified ? 'Retirer la vérification ?' : 'Coordonnées vérifiées ?',
                        message: verified
                          ? 'Les coordonnées de versement repassent en « non vérifiées ».'
                          : 'Confirmez que le moyen de versement appartient bien à ce partenaire.',
                        confirmLabel: verified ? 'Retirer' : 'Confirmer',
                        success: 'Coordonnées mises à jour.',
                        run: () => setReferralPayoutVerified(id, !verified),
                      }).then((ok) => ok && void load.reload())
                    }
                  />
                  <AdminButton
                    label={active ? 'Désactiver' : 'Réactiver'}
                    tone={active ? 'danger' : 'success'}
                    icon={active ? 'pause' : 'refresh'}
                    onPress={() =>
                      void act({
                        title: active ? `Désactiver « ${name} » ?` : `Réactiver « ${name} » ?`,
                        message: active
                          ? 'Son code de parrainage cesse de générer des commissions.'
                          : 'Son code de parrainage génère de nouveau des commissions.',
                        confirmLabel: active ? 'Désactiver' : 'Réactiver',
                        tone: active ? 'danger' : 'primary',
                        success: active ? 'Partenaire désactivé.' : 'Partenaire réactivé.',
                        run: () => setReferralPartnerActive(id, !active),
                      }).then((ok) => ok && void load.reload())
                    }
                  />
                </AdminItem>
              );
            })}
          </View>
        )}
      </AdminAsync>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: 12 },
  list: { gap: 8 },
  note: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: colors.textSecondary },
}));
