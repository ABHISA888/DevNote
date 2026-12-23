import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useScrollReveal } from '../../hooks/useScrollReveal';

export default function CTASection() {
  const { ref, isVisible } = useScrollReveal();

  return (
    <section className="bg-[var(--dn-bg-canvas)] px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div
          ref={ref}
          data-visible={isVisible ? 'true' : 'false'}
          className="dn-reveal rounded-[var(--dn-radius-xl)] border border-[#242b27] bg-[#101413] px-6 py-14 text-center text-[#F8F7F4] shadow-[var(--dn-shadow-md)] sm:px-12 sm:py-16"
        >
          <span
            aria-hidden="true"
            className="mx-auto mb-5 block h-px w-12 bg-[#C5A477]"
          />
          <h2 className="mx-auto max-w-xl text-2xl font-semibold tracking-[-0.025em] text-[#F8F7F4] sm:text-4xl">
            Keep every repository, note, and task in context.
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-[#C9C5BC]">
            Create your DevNote workspace in seconds and collaborate cleanly with your engineering team.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              to="/signup"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[var(--dn-radius-lg)] bg-[#46685B] px-6 text-sm font-medium text-[#F8F7F4] transition-colors hover:bg-[#39574B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D9787] focus-visible:ring-offset-2 focus-visible:ring-offset-[#101413] sm:w-auto"
            >
              <span>Get Started</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
            <Link
              to="/login"
              className="inline-flex h-11 w-full items-center justify-center rounded-[var(--dn-radius-lg)] border border-[#333c37] bg-[#171c19] px-6 text-sm font-medium text-[#F8F7F4] transition-colors hover:bg-[#202622] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D9787] focus-visible:ring-offset-2 focus-visible:ring-offset-[#101413] sm:w-auto"
            >
              Login
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
