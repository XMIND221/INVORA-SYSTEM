import { AccueilWorkspace } from '@/components/accueil/AccueilWorkspace';
import { VisitorAccueilWorkspace } from '@/components/visitor/VisitorAccueilWorkspace';
import { MobileShell } from '@/components/invora/MobileShell';
import { useInvoraExperience } from '@/contexts/InvoraExperienceContext';

export default function AccueilScreen() {
  const { isVisitor, experience } = useInvoraExperience();

  return (
    <MobileShell showTabs scroll={false}>
      {isVisitor ? (
        <VisitorAccueilWorkspace key={`visiteur-${experience}`} />
      ) : (
        <AccueilWorkspace key={`orga-${experience}`} />
      )}
    </MobileShell>
  );
}
