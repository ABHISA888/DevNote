import { DevNoteLogo } from '../brand';

/**
 * AuthHeader — Displays compact DevNote brand identity on mobile (where the
 * desktop split brand panel is hidden) plus crisp screen heading & subtitle.
 */
export default function AuthHeader({
  title = 'Create your account',
  subtitle = 'Set up your workspace for repositories, tasks, notes, and environment configuration.',
}) {
  return (
    <div className="flex flex-col text-left">
      <div className="mb-5 flex justify-center lg:hidden">
        <DevNoteLogo size="md" layout="stacked" animated={false} />
      </div>

      <div className="w-full space-y-1.5">
        <h1 className="text-xl font-semibold tracking-[-0.02em] text-[var(--dn-text-primary)] sm:text-2xl">
          {title}
        </h1>
        <p className="text-xs leading-relaxed text-[var(--dn-text-secondary)]">
          {subtitle}
        </p>
      </div>
    </div>
  );
}
