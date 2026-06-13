import { useMemo } from 'react';
import { computeEventHealthScore } from '@/lib/event-health-engine';
import { detectMissingSetup } from '@/lib/event-automation-engine';
import { generateEventInsights } from '@/lib/event-insights-engine';
import { normalizeEventTimeline } from '@/lib/event-timeline-engine';
import { buildDistributionPlan } from '@/lib/smart-distribution-engine';
import type { useExperienceHub } from '@/hooks/useExperienceHub';

type Hub = ReturnType<typeof useExperienceHub>;

export function useEventIntelligence(hub: Hub, extras?: { badgeCount?: number; hasCreativeKit?: boolean }) {
  return useMemo(() => {
    const event = hub.event;
    if (!event) {
      return {
        health: null,
        insights: [],
        automation: [],
        timeline: [],
        distribution: [],
      };
    }

    const healthInput = {
      event,
      kpis: hub.kpis,
      finance: hub.finance,
      inviter: hub.inviter,
      vendre: hub.vendre,
      scanner: hub.scanner,
      partners: hub.partners,
      teamCount: hub.team?.totalStaff ?? 0,
    };

    const health = computeEventHealthScore(healthInput);
    const insights = generateEventInsights(healthInput, health);
    const automation = detectMissingSetup({
      event,
      inviter: hub.inviter,
      vendre: hub.vendre,
      scanner: hub.scanner,
      partners: hub.partners,
      teamCount: hub.team?.totalStaff ?? 0,
      badgeCount: extras?.badgeCount ?? 0,
      hasCreativeKit: extras?.hasCreativeKit ?? true,
    });
    const timeline = normalizeEventTimeline(hub.activity);
    const distribution = buildDistributionPlan({
      eventId: event.id,
      title: event.title,
      slug: event.slug,
      universe: event.universe === 'vendre' ? 'vendre' : 'inviter',
    });

    return { health, insights, automation, timeline, distribution };
  }, [hub, extras?.badgeCount, extras?.hasCreativeKit]);
}
