import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import {
  AdminAsync,
  AdminButton,
  AdminCard,
  AdminItem,
  AdminKpis,
  AdminSectionTitle,
  AdminSegments,
  AdminStatus,
  fmtDate,
  fmtInt,
  str,
  useAdminLoad,
} from '@/components/admin/AdminKit';
import { AdminWebSheet } from '@/components/admin/AdminWebSheet';
import { colors, fonts, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { env } from '@/lib/env';
import { supabase } from '@/lib/supabase';
import { HOSTED_WEB_ADMIN_URL, listAuditLogs, listSms } from '@/services/platform-admin.service';

function hostOf(url: string): string {
  try {
    return new URL(url).host;
  } catch {
    return url || '—';
  }
}

export function AdminSettingsSection() {
  useTheme();
  const [webOpen, setWebOpen] = useState(false);
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void supabase.auth.getUser().then(({ data }) => {
      if (!cancelled) setEmail(data.user?.email ?? null);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <View style={styles.wrap}>
      <AdminCard title="Session administrateur">
        <Row label="Compte connecté" value={email ?? '—'} />
        <Row label="Permission" value="admin.global" />
        <Row label="Base de données" value={hostOf(env.supabaseUrl)} />
        <Row label="Site public" value={env.appUrl ? hostOf(env.appUrl) : 'non configuré'} />
      </AdminCard>

      <AdminCard
        title="Règles de la plateforme"
        hint="Rappel des règles appliquées par le serveur. Elles se modifient par migration, pas depuis cet écran."
      >
        <Row label="Frais de service" value="10 % payés par le visiteur" />
        <Row label="Prix du billet" value="100 % pour l’établissement" />
        <Row label="Crédits INVITER" value="1 crédit = 1 accès" />
        <Row label="Retrait partenaire" value="à partir de 10 000 F" />
      </AdminCard>

      <AdminCard title="Administration web" hint="Le back-office web hébergé partage les mêmes droits.">
        <View>
          <AdminButton label="Ouvrir l’administration web" tone="ghost" icon="globe-outline" onPress={() => setWebOpen(true)} />
        </View>
      </AdminCard>
      <AdminWebSheet url={webOpen ? HOSTED_WEB_ADMIN_URL : null} onClose={() => setWebOpen(false)} />
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue} selectable>
        {value}
      </Text>
    </View>
  );
}

type LogFilter = 'all' | 'login' | 'support' | 'professional' | 'user' | 'event' | 'credit';

const LOG_FILTER: Record<LogFilter, string | null> = {
  all: null,
  login: 'admin.login',
  support: 'support',
  professional: 'professional',
  user: 'user',
  event: 'event',
  credit: 'credit',
};

const ACTION_LABEL: Record<string, string> = {
  'admin.login': 'Connexion à la console',
  'admin.dashboard_view': 'Consultation du tableau de bord',
  'admin.support_reply': 'Réponse à une réclamation',
  'admin.support_create': 'Ticket support créé',
  professional_application_approved: 'Établissement validé',
  professional_application_rejected: 'Établissement rejeté',
  professional_application_suspended: 'Établissement suspendu',
  professional_application_reactivated: 'Établissement réactivé',
};

export function AdminSecuritySection() {
  useTheme();
  const [filter, setFilter] = useState<LogFilter>('all');
  const load = useAdminLoad(() => listAuditLogs(LOG_FILTER[filter]), [filter]);

  return (
    <View style={styles.wrap}>
      <Text style={styles.note}>
        Journal d’audit : chaque action d’administration est enregistrée avec son auteur et sa date. Il ne
        peut pas être modifié depuis l’application.
      </Text>
      <AdminSegments
        value={filter}
        onChange={setFilter}
        items={[
          { id: 'all', label: 'Tout', count: filter === 'all' ? load.data?.total ?? null : null },
          { id: 'login', label: 'Connexions', count: filter === 'login' ? load.data?.total ?? null : null },
          { id: 'user', label: 'Comptes', count: filter === 'user' ? load.data?.total ?? null : null },
          { id: 'professional', label: 'Établissements', count: filter === 'professional' ? load.data?.total ?? null : null },
          { id: 'event', label: 'Événements', count: filter === 'event' ? load.data?.total ?? null : null },
          { id: 'credit', label: 'Crédits', count: filter === 'credit' ? load.data?.total ?? null : null },
          { id: 'support', label: 'Support', count: filter === 'support' ? load.data?.total ?? null : null },
        ]}
      />
      <AdminAsync
        load={load}
        isEmpty={(page) => page.rows.length === 0}
        empty={{ title: 'Aucune entrée', icon: 'document-text-outline' }}
      >
        {(page) => (
          <View style={styles.list}>
            {page.rows.map((row) => {
              const action = str(row, 'action');
              return (
                <AdminItem
                  key={String(row.id)}
                  title={ACTION_LABEL[action] ?? action.replace(/[._]/g, ' ')}
                  subtitle={[str(row, 'actorName'), str(row, 'actorEmail')].filter(Boolean).join(' · ') || 'Système'}
                  lines={[
                    `${fmtDate(row.createdAt, true)} · ${str(row, 'entityType') || '—'}`,
                    row.entityId ? `Élément ${str(row, 'entityId').slice(0, 8)}…` : null,
                  ]}
                />
              );
            })}
          </View>
        )}
      </AdminAsync>
    </View>
  );
}

export function AdminSmsSection() {
  useTheme();
  const load = useAdminLoad(listSms, []);
  return (
    <AdminAsync load={load}>
      {(page) => (
        <View style={styles.wrap}>
          <AdminKpis
            columns={3}
            items={[
              { label: 'SMS envoyés', value: fmtInt(page.summary.sent), tone: 'success' },
              { label: 'Codes de connexion', value: fmtInt(page.summary.otp) },
              { label: 'Échecs', value: fmtInt(page.summary.failed), tone: page.summary.failed ? 'danger' : undefined },
            ]}
          />
          <AdminSectionTitle title="Derniers envois" />
          {page.rows.length === 0 ? (
            <Text style={styles.note}>Aucun SMS envoyé.</Text>
          ) : (
            <View style={styles.list}>
              {page.rows.map((row) => (
                <AdminItem
                  key={String(row.id)}
                  title={str(row, 'phone') || 'Numéro inconnu'}
                  subtitle={str(row, 'kind').replace(/_/g, ' ')}
                  status={<AdminStatus value={row.status} />}
                  lines={[str(row, 'preview') || null, row.error ? `Erreur : ${str(row, 'error')}` : null, fmtDate(row.createdAt, true)]}
                />
              ))}
            </View>
          )}
        </View>
      )}
    </AdminAsync>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: 12 },
  list: { gap: 8 },
  note: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: colors.textSecondary },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  rowLabel: { fontFamily: fonts.sans, fontSize: 13, color: colors.textSecondary },
  rowValue: { flexShrink: 1, textAlign: 'right', fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.textPrimary },
}));
