import type { Href } from 'expo-router';
import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { CtaButton } from '@/components/ux/CtaButton';
import { SectionHeader } from '@/components/ux/SectionHeader';
import { spacing } from '@/constants/theme';
import type { Universe } from '@/lib/invora-mock';
import { MobileShell } from './MobileShell';
import { GlassPanel, StatBadge } from './Primitives';
import { ScreenHeader } from './ScreenHeader';
import { EmptyState, EventOsMenuRow } from './States';
import type { ShellBg } from './theme';

type Row = {
  icon: string;
  title: string;
  subtitle?: string;
  href: Href;
  badge?: ReactNode;
};

type ModuleCtaVariant = 'primary' | 'secondary' | 'ghost' | 'universe' | 'glass' | 'whatsapp';

interface Props {
  title: string;
  back: Href;
  universe?: Universe;
  eyebrow?: string;
  intro?: string;
  stat?: { value: ReactNode; label: string }[];
  cta?: { label: string; href?: Href; onPress?: () => void; variant?: ModuleCtaVariant };
  rows?: Row[];
  empty?: { title: string; hint?: string };
  children?: ReactNode;
  showTabs?: boolean;
  bg?: ShellBg;
}

export function ModuleScreen({
  title,
  back,
  universe,
  eyebrow,
  intro,
  stat,
  cta,
  rows,
  empty,
  children,
  showTabs,
  bg,
}: Props) {
  const router = useRouter();
  const headerEyebrow = eyebrow ?? 'Hub';
  const ctaVariant =
    cta?.variant ??
    (universe === 'inviter' || universe === 'vendre' ? 'universe' : 'primary');
  const ctaUniverse = universe === 'vendre' ? 'vendre' : 'inviter';

  return (
    <MobileShell
      showTabs={showTabs}
      bg={bg}
      header={<ScreenHeader back={back} eyebrow={headerEyebrow} title={title} />}
    >
      {(eyebrow || intro) && (
        <View style={styles.introPad}>
          <SectionHeader eyebrow={eyebrow ?? 'Hub'} title={intro} />
        </View>
      )}
      {(stat || cta) && (
        <View style={styles.glassPad}>
          <GlassPanel>
            {stat ? (
              <View style={styles.statGrid}>
                {stat.map((s, i) => (
                  <StatBadge
                    key={i}
                    value={s.value}
                    label={s.label}
                    accent={i === 0 ? universe : undefined}
                  />
                ))}
              </View>
            ) : null}
            {cta ? (
              <View style={stat ? styles.cta : undefined}>
                <CtaButton
                  label={cta.label}
                  variant={ctaVariant}
                  universe={ctaUniverse}
                  onPress={() => {
                    if (cta.onPress) {
                      cta.onPress();
                      return;
                    }
                    if (cta.href) router.push(cta.href);
                  }}
                />
              </View>
            ) : null}
          </GlassPanel>
        </View>
      )}
      {rows && rows.length > 0 ? (
        <View style={styles.rows}>
          {rows.map((r) => (
            <EventOsMenuRow
              key={r.title}
              icon={r.icon}
              title={r.title}
              subtitle={r.subtitle}
              href={r.href}
              universe={universe}
              badge={r.badge}
            />
          ))}
        </View>
      ) : null}
      {rows && rows.length === 0 && empty ? (
        <EmptyState title={empty.title} hint={empty.hint} />
      ) : null}
      {children ? <View style={styles.children}>{children}</View> : null}
    </MobileShell>
  );
}

const PAD = 20;

const styles = StyleSheet.create({
  introPad: { paddingHorizontal: PAD, paddingTop: spacing.md },
  glassPad: { paddingHorizontal: PAD, paddingTop: spacing.md },
  statGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'space-between',
  },
  cta: { marginTop: 16 },
  rows: { paddingHorizontal: PAD, paddingTop: spacing.lg, gap: 8 },
  children: { paddingHorizontal: PAD, paddingTop: spacing.lg },
});

export { SurfaceCard } from './Primitives';
