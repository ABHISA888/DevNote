import { CountUp } from '../reactbits';

export default function ProductivityCard({
  completedThisMonth = 0,
  currentStreak = 0,
  quote,
}) {
  return (
    <section
      aria-labelledby="productivity-insights-heading"
      className="flex h-full flex-col justify-between rounded-[var(--dn-radius-lg)] border border-[#2D3631] bg-[#101413] p-6 text-[#F8F7F4] shadow-[var(--dn-shadow-sm)]"
    >
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-[#2D3631] pb-4">
          <h3
            id="productivity-insights-heading"
            className="text-base font-semibold tracking-[-0.015em] text-[#F8F7F4]"
          >
            Productivity Insights
          </h3>
          <span className="h-1.5 w-6 rounded-full bg-[#C5A477]" aria-hidden="true" />
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex items-end justify-between border-b border-[#2D3631]/70 pb-4">
            <span className="text-xs font-medium text-[#A8A39A]">Completed this month</span>
            <span className="font-mono text-2xl font-semibold tracking-tight text-[#F8F7F4]">
              <CountUp to={Number(completedThisMonth) || 0} duration={0.65} trigger="load" />
            </span>
          </div>

          <div className="flex items-end justify-between">
            <span className="text-xs font-medium text-[#A8A39A]">Current streak</span>
            <span className="font-mono text-lg font-semibold text-[#C5A477]">
              <CountUp
                to={Number(currentStreak) || 0}
                suffix=" days"
                duration={0.65}
                trigger="load"
              />
            </span>
          </div>
        </div>
      </div>

      <p className="mt-8 border-t border-[#2D3631] pt-4 text-xs leading-relaxed text-[#A8A39A]">
        {quote}
      </p>
    </section>
  );
}
