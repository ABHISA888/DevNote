import { Fragment } from 'react';
import { Check } from 'lucide-react';

export default function StepIndicator({ currentStep }) {
  const steps = [
    { id: 1, label: 'Basic Info' },
    { id: 2, label: 'Tech Stack' },
    { id: 3, label: 'Integrations' },
    { id: 4, label: 'Timeline' },
    { id: 5, label: 'Review' }
  ];

  return (
    <div className="w-full border-b border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] py-4">
      <div className="mx-auto flex max-w-2xl items-center justify-between px-4 sm:px-6">
        {steps.map((step, index) => {
          const isCompleted = currentStep > step.id;
          const isActive = currentStep === step.id;

          return (
            <Fragment key={step.id}>
              {/* Step Circle & Text */}
              <div className="relative flex flex-1 flex-col items-center">
                <div
                  className={`flex h-7 w-7 items-center justify-center rounded-full border text-xs font-semibold transition-all duration-200 ${
                    isCompleted
                      ? 'border-[var(--dn-brand-primary)] bg-[var(--dn-brand-primary-btn)] text-[var(--dn-text-on-brand)]'
                      : isActive
                      ? 'scale-105 border-[var(--dn-brand-primary)] bg-[var(--dn-brand-primary-subtle)] text-[var(--dn-brand-primary-text)] ring-2 ring-[var(--dn-brand-primary)]/20'
                      : 'border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] text-[var(--dn-text-muted)]'
                  }`}
                >
                  {isCompleted ? <Check size={13} strokeWidth={2.5} /> : step.id}
                </div>
                <span
                  className={`mt-1.5 text-[10px] font-medium uppercase tracking-wider transition-colors duration-200 ${
                    isActive
                      ? 'text-[var(--dn-brand-primary-text)]'
                      : isCompleted
                      ? 'text-[var(--dn-text-primary)]'
                      : 'text-[var(--dn-text-muted)]'
                  }`}
                >
                  {step.label}
                </span>
              </div>

              {/* Connecting line (not after the last step) */}
              {index < steps.length - 1 && (
                <div
                  className={`-mt-4 mx-2 h-px flex-1 transition-all duration-300 ${
                    isCompleted ? 'bg-[var(--dn-brand-primary)]' : 'bg-[var(--dn-border-default)]'
                  }`}
                />
              )}
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}
