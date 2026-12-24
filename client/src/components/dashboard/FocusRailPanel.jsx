import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  FolderPlus,
  Pencil,
  Pin,
} from 'lucide-react';
import { DN_EASE, listItemVariants } from '../motion';

export default function FocusRailPanel({ projects = [], tasks = [] }) {
  const navigate = useNavigate();
  const [activityExpanded, setActivityExpanded] = useState(false);

  const upcomingDeadlines = projects
    .filter((p) => p.deadline && p.status !== 'Completed')
    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
    .slice(0, 3);

  const pinnedList = projects.filter((p) => p.isPinned || p.isFavorite).slice(0, 4);

  const activityEvents = [];
  projects.forEach((p) => {
    const pid = p._id || p.id;
    if (p.updatedAt && p.createdAt && p.updatedAt !== p.createdAt) {
      activityEvents.push({
        id: `proj-up-${pid}`,
        title: `Updated "${p.name}"`,
        date: new Date(p.updatedAt),
        type: 'Project',
        icon: Pencil,
        projectId: pid,
      });
    } else if (p.createdAt) {
      activityEvents.push({
        id: `proj-new-${pid}`,
        title: `Created "${p.name}"`,
        date: new Date(p.createdAt),
        type: 'Project',
        icon: FolderPlus,
        projectId: pid,
      });
    }
  });

  tasks.forEach((t) => {
    const tid = t._id || t.id;
    const timestamp = t.updatedAt || t.createdAt;
    if (!timestamp) return;
    const projectId = typeof t.project === 'object' ? t.project?._id || t.project?.id : t.project;
    activityEvents.push({
      id: `task-${tid}`,
      title: `${t.status === 'Completed' ? 'Completed' : 'Task:'} "${t.title}"`,
      date: new Date(timestamp),
      type: t.status || 'Task',
      icon: CheckCircle2,
      projectId,
    });
  });

  const sortedEvents = activityEvents.sort((a, b) => b.date - a.date);
  const visibleEvents = activityExpanded ? sortedEvents.slice(0, 6) : sortedEvents.slice(0, 3);
  const hasExpandableActivity = sortedEvents.length > 3;

  const formatDeadlineBadge = (deadline) => {
    const diffDays = Math.ceil((new Date(deadline) - new Date()) / (1000 * 60 * 60 * 24));
    if (diffDays < 0) return { label: 'Overdue', cls: 'text-[var(--dn-status-danger)]' };
    if (diffDays === 0) return { label: 'Today', cls: 'text-[var(--dn-status-danger)]' };
    if (diffDays === 1) return { label: 'Tomorrow', cls: 'text-[var(--dn-status-warning)]' };
    return { label: `In ${diffDays}d`, cls: 'text-[var(--dn-text-muted)]' };
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Upcoming Deadlines */}
      <section
        aria-labelledby="rail-deadlines-heading"
        className="rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-4 shadow-[var(--dn-shadow-xs)]"
      >
        <div className="mb-3 flex items-center justify-between px-1">
          <h2
            id="rail-deadlines-heading"
            className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dn-text-muted)]"
          >
            <CalendarClock size={13} aria-hidden="true" />
            <span>Upcoming Deadlines</span>
          </h2>
          {upcomingDeadlines.length > 0 && (
            <Link
              to="/projects"
              className="text-[11px] font-medium text-[var(--dn-brand-primary-text)] hover:underline"
            >
              View all
            </Link>
          )}
        </div>

        {upcomingDeadlines.length === 0 ? (
          <p className="px-1 py-2 text-xs text-[var(--dn-text-muted)]">
            No upcoming project deadlines scheduled.
          </p>
        ) : (
          <div className="flex flex-col gap-1.5">
            <AnimatePresence initial={false}>
              {upcomingDeadlines.map((p) => {
                const pid = p._id || p.id;
                const badge = formatDeadlineBadge(p.deadline);
                return (
                  <motion.button
                    key={pid}
                    variants={listItemVariants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    layout
                    type="button"
                    onClick={() => pid && navigate(`/project/${pid}`)}
                    className="group flex w-full items-center justify-between gap-2 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-3 py-2 text-left transition-colors hover:border-[var(--dn-border-default)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
                  >
                    <span className="truncate text-xs font-medium text-[var(--dn-text-primary)] group-hover:text-[var(--dn-brand-primary-text)]">
                      {p.name}
                    </span>
                    <span className={`shrink-0 font-mono text-[11px] font-medium ${badge.cls}`}>
                      {badge.label}
                    </span>
                  </motion.button>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </section>

      {/* Pinned Workspaces */}
      <section
        aria-labelledby="rail-pinned-heading"
        className="rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-4 shadow-[var(--dn-shadow-xs)]"
      >
        <div className="mb-3 flex items-center justify-between px-1">
          <h2
            id="rail-pinned-heading"
            className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dn-text-muted)]"
          >
            <Pin size={13} aria-hidden="true" />
            <span>Pinned Workspaces</span>
          </h2>
        </div>

        {pinnedList.length === 0 ? (
          <p className="px-1 py-2 text-xs text-[var(--dn-text-muted)]">
            Pin or favorite a project to surface it here.
          </p>
        ) : (
          <div className="flex flex-col gap-1.5">
            <AnimatePresence initial={false}>
              {pinnedList.map((project) => {
                const pid = project._id || project.id;
                return (
                  <motion.button
                    key={pid}
                    variants={listItemVariants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    layout
                    type="button"
                    onClick={() => pid && navigate(`/project/${pid}`)}
                    className="group flex w-full items-center justify-between gap-2 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-3 py-2 text-left transition-colors hover:border-[var(--dn-border-default)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-xs font-medium text-[var(--dn-text-primary)] group-hover:text-[var(--dn-brand-primary-text)]">
                        {project.name}
                      </div>
                      <div className="truncate font-mono text-[10px] text-[var(--dn-text-muted)]">
                        {project.status || 'Todo'}
                      </div>
                    </div>
                    <ArrowUpRight
                      size={13}
                      aria-hidden="true"
                      className="shrink-0 text-[var(--dn-text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--dn-text-primary)]"
                    />
                  </motion.button>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </section>

      {/* Real Recent Activity (rendered only when real events exist) */}
      {sortedEvents.length > 0 && (
        <section
          aria-labelledby="rail-activity-heading"
          className="rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-4 shadow-[var(--dn-shadow-xs)]"
        >
          <div className="mb-3 flex items-center justify-between px-1">
            <h2
              id="rail-activity-heading"
              className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dn-text-muted)]"
            >
              Recent Activity
            </h2>
            {hasExpandableActivity && (
              <button
                type="button"
                aria-expanded={activityExpanded}
                onClick={() => setActivityExpanded((v) => !v)}
                className="inline-flex items-center gap-1 font-mono text-[10px] font-medium text-[var(--dn-brand-primary-text)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
              >
                <span>{activityExpanded ? 'Show less' : `More (${sortedEvents.length})`}</span>
                <ChevronDown
                  size={12}
                  aria-hidden="true"
                  className={`transition-transform duration-[var(--dn-motion-fast)] ${
                    activityExpanded ? 'rotate-180' : ''
                  }`}
                />
              </button>
            )}
          </div>

          <div className="flex flex-col divide-y divide-[var(--dn-border-subtle)]">
            <AnimatePresence initial={false}>
              {visibleEvents.map((event) => {
                const Icon = event.icon;
                const formattedDate = event.date.toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                });
                const rowContent = (
                  <div className="flex items-start gap-2.5 py-2.5 first:pt-1 last:pb-1">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] text-[var(--dn-text-secondary)]">
                      <Icon size={12} aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium text-[var(--dn-text-primary)]">
                        {event.title}
                      </p>
                      <p className="mt-0.5 font-mono text-[10px] text-[var(--dn-text-muted)]">
                        {formattedDate} &middot; {event.type}
                      </p>
                    </div>
                  </div>
                );

                return (
                  <motion.div
                    key={event.id}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.18, ease: DN_EASE }}
                  >
                    {event.projectId ? (
                      <button
                        type="button"
                        onClick={() => navigate(`/project/${event.projectId}`)}
                        className="w-full text-left transition-colors hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
                      >
                        {rowContent}
                      </button>
                    ) : (
                      rowContent
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </section>
      )}
    </div>
  );
}
