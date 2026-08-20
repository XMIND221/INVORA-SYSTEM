import { ReactNode } from 'react';
import { AppHeader } from '@/components/ux/AppHeader';
import { EventOsScreen } from '@/components/Screen';
import { FadeInView } from '@/components/ux/FadeInView';
import { FLOW_MOTION } from '@/design/motion-system';

type Props = {
  title: string;
  subtitle?: string;
  step?: { current: number; total: number; label?: string };
  children: ReactNode;
};

/** Écran secondaire avec retour cohérent */
export function StackScreen({ title, subtitle, step, children }: Props) {
  return (
    <EventOsScreen>
      <AppHeader variant="stack" title={title} subtitle={subtitle} step={step} />
      <FadeInView preset={FLOW_MOTION.hub}>{children}</FadeInView>
    </EventOsScreen>
  );
}
