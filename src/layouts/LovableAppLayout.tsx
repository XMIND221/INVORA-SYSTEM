import { Outlet } from 'react-router-dom';
import { BottomNav } from '@/components/lovable/BottomNav';
import { ExperienceRouteGuard } from '@/components/lovable/ExperienceRouteGuard';

export function LovableAppLayout() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-md min-h-screen pb-32">
        <ExperienceRouteGuard>
          <Outlet />
        </ExperienceRouteGuard>
      </div>
      <BottomNav />
    </div>
  );
}
