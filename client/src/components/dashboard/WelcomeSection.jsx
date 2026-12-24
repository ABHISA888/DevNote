import { useAuth } from '../../context/AuthContext';
import { BlurText } from '../reactbits';

function getGreetingPrefix() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export default function WelcomeSection() {
  const { user } = useAuth();
  const name = user?.name?.trim() || 'Developer';
  const greeting = `${getGreetingPrefix()}, ${name}`;

  return (
    <div className="mb-8 flex flex-col gap-2 border-b border-[var(--dn-border-subtle)] pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--dn-accent-champagne-text)]">
          Workspace Overview
        </p>
        <BlurText
          as="h1"
          text={greeting}
          animateBy="words"
          direction="bottom"
          delay={45}
          stepDuration={0.24}
          blur={5}
          distance={10}
          trigger="load"
          loop={false}
          className="mt-1.5 text-2xl font-semibold tracking-[-0.025em] text-[var(--dn-text-primary)] sm:text-3xl"
        />
        <p className="mt-1.5 text-sm text-[var(--dn-text-secondary)]">
          Live status across your repositories, deadlines, and project workspaces.
        </p>
      </div>
    </div>
  );
}
