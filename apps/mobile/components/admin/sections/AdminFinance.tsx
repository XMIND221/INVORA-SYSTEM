import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import {
  AdminAsync,
  AdminButton,
  AdminCard,
  AdminItem,
  AdminKpis,
  AdminSearch,
  AdminSectionTitle,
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
import { colors, fonts, radius, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import {
  actOnPayout,
  adjustCredits,
  listCreditLedger,
  listCreditPayments,
  listPayouts,
  listTicketSettlements,
  loadCreditSales,
  loadFinanceOverview,
  loadReferralOverview,
  type ConsoleCounters,
  type PaymentBucket,
  type PayoutBucket,
  type Row,
} from '@/services/platform-admin.service';

/* ------------------------------------------------------------------ */
/* Transactions                                                        */
/* ------------------------------------------------------------------ */

type TxView = PaymentBucket | 'billetterie';

export function AdminTransactionsSection({ counters }: { counters: ConsoleCounters | null }) {
  useTheme();
  const [view, setView] = useState<TxView>('completed');
  const [query, setQuery] = useState('');
  const search = useDebounced(query);

  return (
    <View style={styles.wrap}>
      <AdminSegments
        value={view}
        onChange={setView}
        items={[
          { id: 'completed', label: 'Encaissé', count: counters?.payments.completed },
          { id: 'pending', label: 'En attente', count: counters?.payments.pending },
          { id: 'anomalies', label: 'Anomalies', count: counters?.payments.anomalies, alert: true },
          { id: 'billetterie', label: 'Billetterie 30 j' },
        ]}
      />
      {view === 'billetterie' ? (
        <TicketSettlements />
      ) : (
        <>
          <Text style={styles.note}>
            Achats de crédits INVITER. Les paiements se rapprochent automatiquement à la confirmation du
            prestataire : cette liste est en lecture seule.
          </Text>
          <AdminSearch value={query} onChange={setQuery} placeholder="Référence du paiement" />
          <CreditPayments bucket={view} search={search} />
        </>
      )}
    </View>
  );
}

function CreditPayments({ bucket, search }: { bucket: PaymentBucket; search: string }) {
  const load = useAdminLoad(() => listCreditPayments(bucket, search), [bucket, search]);
  return (
    <AdminAsync
      load={load}
      isEmpty={(page) => page.rows.length === 0}
      empty={{
        title: bucket === 'anomalies' ? 'Aucune anomalie' : 'Aucun paiement',
        hint: bucket === 'anomalies' ? 'Aucun paiement échoué, annulé ou expiré.' : undefined,
        icon: 'card-outline',
      }}
    >
      {(page) => (
        <View style={styles.list}>
          {page.total > page.rows.length ? (
            <Text style={styles.note}>
              {fmtInt(page.rows.length)} affichés sur {fmtInt(page.total)}. Affinez avec la recherche.
            </Text>
          ) : null}
          {page.rows.map((row) => (
            <AdminItem
              key={String(row.id)}
              title={`${fmtFcfa(row.amount)} · ${fmtInt(row.credits)} crédit(s)`}
              subtitle={[str(row, 'userName'), str(row, 'userEmail')].filter(Boolean).join(' · ')}
              status={<AdminStatus value={row.status} />}
              lines={[
                `Réf. ${str(row, 'reference') || '—'} · ${str(row, 'paymentMethod') || 'Moyen inconnu'}`,
                row.paidAt ? `Payé le ${fmtDate(row.paidAt, true)}` : `Créé le ${fmtDate(row.createdAt, true)}`,
              ]}
            />
          ))}
        </View>
      )}
    </AdminAsync>
  );
}

function TicketSettlements() {
  const [status, setStatus] = useState<'paid' | 'refunded'>('paid');
  const load = useAdminLoad(() => listTicketSettlements(status), [status]);
  return (
    <View style={styles.wrap}>
      <Text style={styles.note}>
        Ventes de billets VENDRE des 30 derniers jours. Le visiteur paie 10 % de frais de service,
        l’établissement garde 100 % du prix.
      </Text>
      <AdminSegments
        value={status}
        onChange={setStatus}
        items={[
          { id: 'paid', label: 'Payées', count: status === 'paid' ? load.data?.length ?? null : null },
          { id: 'refunded', label: 'Remboursées', count: status === 'refunded' ? load.data?.length ?? null : null },
        ]}
      />
      <AdminAsync
        load={load}
        isEmpty={(rows) => rows.length === 0}
        empty={{ title: 'Aucune vente sur 30 jours', icon: 'ticket-outline' }}
      >
        {(rows) => (
          <View style={styles.list}>
            {rows.map((row) => (
              <AdminItem
                key={String(row.settlement_id)}
                title={`${fmtFcfa(row.gross_fcfa)} · ${str(row, 'event_title') || 'Événement'}`}
                subtitle={[str(row, 'establishment_name'), str(row, 'buyer_name')].filter(Boolean).join(' · ')}
                status={<AdminStatus value={row.payment_status} />}
                lines={[
                  `${fmtInt(row.quantity)} × ${str(row, 'ticket_type_name') || 'billet'} à ${fmtFcfa(row.ticket_price_fcfa)}`,
                  `Frais visiteur ${fmtFcfa(row.visitor_fee_fcfa)} · prestataire ${fmtFcfa(row.paytech_fee_fcfa)} · établissement ${fmtFcfa(row.venue_amount_fcfa)}`,
                  `Réf. ${str(row, 'reference_code') || '—'} · ${fmtDate(row.frozen_at, true)}`,
                ]}
              />
            ))}
          </View>
        )}
      </AdminAsync>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Commissions et frais                                                */
/* ------------------------------------------------------------------ */

type Period = 7 | 30 | 90;

export function AdminFeesSection() {
  useTheme();
  const [days, setDays] = useState<Period>(30);
  const finance = useAdminLoad(() => loadFinanceOverview(days), [days]);
  const sales = useAdminLoad(loadCreditSales, []);
  const referral = useAdminLoad(loadReferralOverview, []);

  return (
    <View style={styles.wrap}>
      <AdminSegments
        value={String(days) as '7' | '30' | '90'}
        onChange={(id) => setDays(Number(id) as Period)}
        items={[
          { id: '7', label: '7 jours' },
          { id: '30', label: '30 jours' },
          { id: '90', label: '90 jours' },
        ]}
      />
      <AdminSectionTitle title="Billetterie VENDRE" hint="Ventes réglées sur la période." />
      <AdminAsync load={finance}>
        {(f) => (
          <AdminKpis
            items={[
              { label: 'Encaissé (brut)', value: fmtFcfa(f.grossFcfa), hint: `${fmtInt(f.volume)} vente(s)`, tone: 'gold' },
              { label: 'Frais de service visiteurs', value: fmtFcfa(f.visitorFeeFcfa), hint: '10 % payés par le visiteur' },
              { label: 'Commission INVORA', value: fmtFcfa(f.commissionFcfa) },
              { label: 'Frais du prestataire', value: fmtFcfa(f.paytechFeeFcfa) },
              { label: 'Revenu net INVORA', value: fmtFcfa(f.netInvoraRevenueFcfa), tone: 'success' },
              { label: 'Dû aux établissements', value: fmtFcfa(f.amountDueProfessionalsFcfa), hint: '100 % du prix des billets' },
              { label: 'Remboursements', value: fmtFcfa(f.refundedFcfa), hint: `${fmtInt(f.refundedCount)} vente(s)` },
              {
                label: 'Ventes non abouties',
                value: fmtInt(f.pendingCount + f.failedCount),
                hint: `${fmtInt(f.pendingCount)} en attente · ${fmtInt(f.failedCount)} échouées`,
                tone: f.failedCount ? 'warning' : undefined,
              },
            ]}
          />
        )}
      </AdminAsync>

      <AdminSectionTitle title="Crédits INVITER" hint="1 crédit = 1 accès." />
      <AdminAsync load={sales}>
        {(s) => (
          <AdminKpis
            items={[
              { label: "Chiffre d'affaires aujourd'hui", value: fmtFcfa(s.revenueTodayFcfa), hint: `${fmtInt(s.creditsSoldToday)} crédit(s)` },
              { label: "Chiffre d'affaires du mois", value: fmtFcfa(s.revenueMonthFcfa), hint: `${fmtInt(s.creditsSoldMonth)} crédit(s)`, tone: 'gold' },
              { label: 'Paiements réussis (mois)', value: fmtInt(s.successfulMonth), tone: 'success' },
              { label: 'Paiements échoués (mois)', value: fmtInt(s.failedMonth), tone: s.failedMonth ? 'danger' : undefined },
            ]}
          />
        )}
      </AdminAsync>

      <AdminSectionTitle title="Commissions partenaires" hint="Parrainage sur les achats de crédits." />
      <AdminAsync load={referral}>
        {(r) => (
          <AdminKpis
            items={[
              { label: 'En attente', value: fmtFcfa(r.commissionsPendingFcfa) },
              { label: 'Disponibles', value: fmtFcfa(r.commissionsAvailableFcfa), tone: 'gold' },
              { label: 'Déjà versées', value: fmtFcfa(r.withdrawalsPaidFcfa), tone: 'success' },
              { label: 'Retraits ouverts', value: fmtInt(r.withdrawalsOpen) },
            ]}
          />
        )}
      </AdminAsync>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Retraits                                                            */
/* ------------------------------------------------------------------ */

const KIND: Record<string, string> = {
  organizer: 'Organisateur',
  referral: 'Partenaire parrainage',
  partner: 'Partenaire (ancien programme)',
};

export function AdminPayoutsSection({
  counters,
  onChanged,
}: {
  counters: ConsoleCounters | null;
  onChanged: () => void;
}) {
  useTheme();
  const { act } = useAdmin();
  const [bucket, setBucket] = useState<PayoutBucket>('todo');
  const load = useAdminLoad(() => listPayouts(bucket), [bucket]);

  function done() {
    void load.reload();
    onChanged();
  }

  function describe(row: Row): string {
    return `${fmtFcfa(row.amountFcfa)} pour ${str(row, 'beneficiaryName') || 'ce bénéficiaire'}`;
  }

  return (
    <View style={styles.wrap}>
      <AdminSegments
        value={bucket}
        onChange={setBucket}
        items={[
          { id: 'todo', label: 'À traiter', count: counters?.payouts.todo, alert: true },
          { id: 'approved', label: 'À payer', count: counters?.payouts.approved, alert: true },
          { id: 'paid', label: 'Payés', count: counters?.payouts.paid },
          { id: 'rejected', label: 'Rejetés', count: counters?.payouts.rejected },
        ]}
      />
      <Text style={styles.note}>
        {bucket === 'todo'
          ? 'Approuvez ou rejetez chaque demande. Le solde de l’organisateur est vérifié au moment de l’approbation.'
          : bucket === 'approved'
            ? 'Demandes approuvées : envoyez le versement, puis marquez-les payées avec la référence du transfert.'
            : 'Historique des demandes traitées.'}
      </Text>
      <AdminAsync
        load={load}
        isEmpty={(rows) => rows.length === 0}
        empty={{
          title: bucket === 'todo' ? 'Aucun retrait à traiter' : bucket === 'approved' ? 'Aucun versement en attente' : 'Aucun retrait',
          icon: 'wallet-outline',
        }}
      >
        {(rows) => (
          <View style={styles.list}>
            {rows.map((row) => {
              const kind = String(row.kind);
              const method = [str(row, 'payoutMethod'), str(row, 'payoutContact')].filter(Boolean).join(' · ');
              return (
                <AdminItem
                  key={`${kind}-${String(row.id)}`}
                  title={`${fmtFcfa(row.amountFcfa)} · ${str(row, 'beneficiaryName') || 'Bénéficiaire'}`}
                  subtitle={[KIND[kind] ?? kind, str(row, 'partnerCode'), str(row, 'beneficiaryEmail')].filter(Boolean).join(' · ')}
                  status={<AdminStatus value={row.status} />}
                  lines={[
                    `Demandé le ${fmtDate(row.requestedAt, true)}`,
                    row.processedAt ? `Traité le ${fmtDate(row.processedAt, true)}` : null,
                    method ? `Versement : ${method}${row.payoutVerified === false ? ' (coordonnées non vérifiées)' : ''}` : null,
                  ]}
                >
                  {bucket === 'todo' ? (
                    <>
                      <AdminButton
                        label="Approuver"
                        icon="checkmark"
                        onPress={() =>
                          void act({
                            title: 'Approuver ce retrait ?',
                            message: `${describe(row)}. Il passera dans « À payer ».`,
                            confirmLabel: 'Approuver',
                            success: 'Retrait approuvé.',
                            run: () => actOnPayout(row, 'approve'),
                          }).then((ok) => ok && done())
                        }
                      />
                      <AdminButton
                        label="Rejeter"
                        tone="danger"
                        icon="close"
                        onPress={() =>
                          void act({
                            title: 'Rejeter ce retrait ?',
                            message: describe(row),
                            confirmLabel: 'Rejeter',
                            tone: 'danger',
                            input: { label: 'Motif', placeholder: 'Ex. : coordonnées de versement invalides', required: true, minLength: 3 },
                            success: 'Retrait rejeté.',
                            run: (text) => actOnPayout(row, 'reject', text),
                          }).then((ok) => ok && done())
                        }
                      />
                    </>
                  ) : null}
                  {bucket === 'approved' ? (
                    <>
                      <AdminButton
                        label="Marquer payé"
                        tone="success"
                        icon="cash-outline"
                        onPress={() =>
                          void act({
                            title: 'Confirmer le versement ?',
                            message: `${describe(row)}. Ne confirmez qu’après l’envoi effectif de l’argent.`,
                            confirmLabel: 'Marquer payé',
                            input: { label: 'Référence du transfert (facultatif)', placeholder: 'Ex. : Wave TX-4821' },
                            success: 'Retrait marqué payé.',
                            run: (text) => actOnPayout(row, 'paid', text),
                          }).then((ok) => ok && done())
                        }
                      />
                      {kind === 'referral' ? (
                        <AdminButton
                          label="Rejeter"
                          tone="danger"
                          icon="close"
                          onPress={() =>
                            void act({
                              title: 'Rejeter ce retrait ?',
                              message: describe(row),
                              confirmLabel: 'Rejeter',
                              tone: 'danger',
                              input: { label: 'Motif', required: true, minLength: 3 },
                              success: 'Retrait rejeté.',
                              run: (text) => actOnPayout(row, 'reject', text),
                            }).then((ok) => ok && done())
                          }
                        />
                      ) : null}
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

/* ------------------------------------------------------------------ */
/* Crédits                                                             */
/* ------------------------------------------------------------------ */

const TX_TYPE: Record<string, string> = {
  purchase: 'Achat',
  consumption: 'Consommation',
  refund: 'Remboursement',
  adjustment: 'Ajustement',
  admin_adjustment: 'Ajustement admin',
  bonus: 'Bonus',
  referral: 'Parrainage',
};

export function AdminCreditsSection() {
  useTheme();
  const { act } = useAdmin();
  const [userId, setUserId] = useState('');
  const [delta, setDelta] = useState('');
  const [reason, setReason] = useState('');
  const filterId = useDebounced(userId.trim());
  const validId = /^[0-9a-f-]{36}$/i.test(filterId) ? filterId : null;
  const load = useAdminLoad(() => listCreditLedger(validId), [validId]);

  const amount = Number(delta);
  const canApply = /^[0-9a-f-]{36}$/i.test(userId.trim()) && Number.isInteger(amount) && amount !== 0 && reason.trim().length >= 3;

  return (
    <View style={styles.wrap}>
      <AdminCard title="Ajuster un solde" hint="Ajoute ou retire des crédits à un compte. Chaque ajustement est journalisé.">
        <TextInput
          value={userId}
          onChangeText={setUserId}
          placeholder="Identifiant du compte (choisissez-le dans le journal ci-dessous)"
          placeholderTextColor={colors.textMuted}
          autoCapitalize="none"
          style={styles.input}
        />
        <TextInput
          value={delta}
          onChangeText={(value) => setDelta(value.replace(/[^\d-]/g, '').slice(0, 7))}
          placeholder="Nombre de crédits, ex. 10 ou -5"
          placeholderTextColor={colors.textMuted}
          keyboardType="numbers-and-punctuation"
          style={styles.input}
        />
        <TextInput
          value={reason}
          onChangeText={setReason}
          placeholder="Motif (obligatoire)"
          placeholderTextColor={colors.textMuted}
          style={styles.input}
        />
        <AdminButton
          label="Appliquer l’ajustement"
          icon="swap-vertical"
          disabled={!canApply}
          onPress={() =>
            void act({
              title: amount > 0 ? `Ajouter ${fmtInt(amount)} crédit(s) ?` : `Retirer ${fmtInt(Math.abs(amount))} crédit(s) ?`,
              message: `Compte ${userId.trim()}. Motif : ${reason.trim()}.`,
              confirmLabel: 'Appliquer',
              tone: amount < 0 ? 'danger' : 'primary',
              success: 'Le solde est ajusté.',
              run: () => adjustCredits(userId.trim(), amount, reason.trim()),
            }).then((ok) => {
              if (!ok) return;
              setDelta('');
              setReason('');
              void load.reload();
            })
          }
        />
      </AdminCard>

      <AdminSectionTitle
        title="Journal des crédits"
        hint={validId ? 'Mouvements de ce compte.' : 'Derniers mouvements, tous comptes.'}
        right={validId ? <AdminButton label="Tous les comptes" tone="ghost" onPress={() => setUserId('')} /> : null}
      />
      <AdminAsync
        load={load}
        isEmpty={(page) => page.rows.length === 0}
        empty={{ title: 'Aucun mouvement', icon: 'swap-vertical' }}
      >
        {(page) => (
          <View style={styles.list}>
            {page.rows.map((row, index) => {
              const credits = Number(row.credits ?? 0);
              const who = str(row, 'userId');
              return (
                <AdminItem
                  key={`${String(row.id ?? index)}`}
                  title={`${credits > 0 ? '+' : ''}${fmtInt(credits)} crédit(s) · ${TX_TYPE[String(row.txType)] ?? str(row, 'txType')}`}
                  subtitle={[str(row, 'userName'), str(row, 'userEmail')].filter(Boolean).join(' · ')}
                  lines={[
                    `Solde après : ${fmtInt(row.balanceAfter)} · ${fmtDate(row.createdAt, true)}`,
                    str(row, 'motif', 'reason') ? `Motif : ${str(row, 'motif', 'reason')}` : null,
                  ]}
                >
                  {who && who !== validId ? (
                    <AdminButton label="Choisir ce compte" tone="ghost" icon="person-outline" onPress={() => setUserId(who)} />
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

const styles = createThemedStyles(() => ({
  wrap: { gap: 12 },
  list: { gap: 8 },
  note: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: colors.textSecondary },
  input: {
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: fonts.sans,
    fontSize: 15,
    color: colors.textPrimary,
  },
}));
