import { DevNoteLogo } from '../brand';

/**
 * AuthHeader component
 *
 * Displays the DevNote brand mark, wordmark, and screen title at the top of auth forms.
 */
export default function AuthHeader({
  title = 'Create your account',
  subtitle = 'Set up your workspace for repositories, tasks, notes, and environment configuration.',
}) {
  return (
    <div className="flex flex-col items-center text-center">
      <DevNoteLogo size="md" layout="stacked" animated={false} />

      <div className="mt-6 w-full space-y-1 text-left">
        <h1 className="text-xl font-semibold tracking-[-0.02em] text-[var(--dn-text-primary)]">
          {title}
        </h1>
        <p className="text-xs leading-relaxed text-[var(--dn-text-muted)]">
          {subtitle}
        </p>
      </div>
    </div>
  );
}
