import { motion } from 'motion/react';
import { LayoutGrid, List as ListIcon, RotateCcw, Search } from 'lucide-react';
import { DN_SPRING_SNAPPY } from '../motion';

export default function ProjectsToolbar({
  collectionTab,
  onCollectionTabChange,
  counts = { all: 0, pinned: 0, favorites: 0, completed: 0 },
  searchQuery,
  onSearchQueryChange,
  statusFilter,
  onStatusFilterChange,
  priorityFilter,
  onPriorityFilterChange,
  techStackFilter,
  onTechStackFilterChange,
  sortOrder,
  onSortOrderChange,
  availableTechStacks = [],
  viewMode,
  onViewModeChange,
  onResetFilters,
}) {
  const tabs = [
    { id: 'all', label: 'All Projects', count: counts.all },
    { id: 'pinned', label: 'Pinned', count: counts.pinned },
    { id: 'favorites', label: 'Favorites', count: counts.favorites },
    { id: 'completed', label: 'Completed', count: counts.completed },
  ];

  const hasActiveFilters =
    Boolean(searchQuery) ||
    statusFilter !== 'All' ||
    priorityFilter !== 'All' ||
    techStackFilter !== 'All' ||
    collectionTab !== 'all';

  return (
    <div className="mb-6 space-y-3 rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-4 shadow-[var(--dn-shadow-xs)]">
      {/* Top Row: Collection Tabs + Grid/List Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--dn-border-subtle)] pb-3">
        <div
          role="tablist"
          aria-label="Project collections"
          className="flex flex-wrap items-center gap-1"
        >
          {tabs.map((tab) => {
            const active = collectionTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onCollectionTabChange(tab.id)}
                className={`relative inline-flex items-center gap-1.5 rounded-[var(--dn-radius-md)] px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] ${
                  active
                    ? 'text-[var(--dn-text-primary)] font-semibold'
                    : 'text-[var(--dn-text-secondary)] hover:text-[var(--dn-text-primary)]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="projects-explorer-tab"
                    transition={DN_SPRING_SNAPPY}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-[var(--dn-radius-md)] border border-[var(--dn-brand-primary)]/40 bg-[var(--dn-brand-primary-subtle)]"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
                <span className="relative z-10 font-mono text-[10px] text-[var(--dn-text-muted)]">
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Grid / List View Switcher */}
        <div
          role="group"
          aria-label="Project layout view"
          className="inline-flex items-center rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] p-0.5"
        >
          {[
            { id: 'grid', label: 'Grid view', icon: LayoutGrid },
            { id: 'list', label: 'List view', icon: ListIcon },
          ].map((mode) => {
            const Icon = mode.icon;
            const active = viewMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => onViewModeChange(mode.id)}
                aria-pressed={active}
                aria-label={mode.label}
                className={`relative inline-flex h-7 w-8 items-center justify-center rounded-[var(--dn-radius-sm)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)] ${
                  active
                    ? 'text-[var(--dn-brand-primary-fg)]'
                    : 'text-[var(--dn-text-muted)] hover:text-[var(--dn-text-primary)]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="projects-view-mode-pill"
                    transition={DN_SPRING_SNAPPY}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-[var(--dn-radius-sm)] bg-[var(--dn-brand-primary-btn)]"
                  />
                )}
                <Icon size={13} aria-hidden="true" className="relative z-10" />
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Row: Search & Multi-Facet Filters */}
      <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-xs">
          <Search
            size={14}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--dn-text-muted)]"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchQueryChange(e.target.value)}
            aria-label="Search projects by name, description, or tech stack"
            placeholder="Search projects or tech stack..."
            className="h-9 w-full rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] pl-8 pr-3 text-xs text-[var(--dn-text-primary)] placeholder:text-[var(--dn-text-muted)] focus-visible:border-[var(--dn-border-focus)] focus-visible:bg-[var(--dn-bg-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value)}
            className="h-9 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-2.5 text-xs font-medium text-[var(--dn-text-secondary)] focus-visible:border-[var(--dn-border-focus)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
          >
            <option value="All">Status: All</option>
            <option value="Todo">Todo</option>
            <option value="In Progress">In Progress</option>
            <option value="In Review">In Review</option>
            <option value="Completed">Completed</option>
          </select>

          <select
            aria-label="Filter by priority"
            value={priorityFilter}
            onChange={(e) => onPriorityFilterChange(e.target.value)}
            className="h-9 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-2.5 text-xs font-medium text-[var(--dn-text-secondary)] focus-visible:border-[var(--dn-border-focus)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
          >
            <option value="All">Priority: All</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          <select
            aria-label="Filter by technology"
            value={techStackFilter}
            onChange={(e) => onTechStackFilterChange(e.target.value)}
            className="h-9 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-2.5 text-xs font-medium text-[var(--dn-text-secondary)] focus-visible:border-[var(--dn-border-focus)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
          >
            <option value="All">Stack: All</option>
            {availableTechStacks.map((tech) => (
              <option key={tech} value={tech}>
                {tech}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort projects"
            value={sortOrder}
            onChange={(e) => onSortOrderChange(e.target.value)}
            className="h-9 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-2.5 text-xs font-medium text-[var(--dn-text-secondary)] focus-visible:border-[var(--dn-border-focus)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
          >
            <option value="Updated">Sort: Recently Updated</option>
            <option value="Newest">Sort: Newest</option>
            <option value="Oldest">Sort: Oldest</option>
            <option value="Alphabetical">Sort: Name (A–Z)</option>
          </select>

          {hasActiveFilters && onResetFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex h-9 items-center gap-1.5 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-subtle)] bg-transparent px-2.5 text-xs font-medium text-[var(--dn-text-muted)] transition-colors hover:border-[var(--dn-border-default)] hover:text-[var(--dn-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
            >
              <RotateCcw size={12} aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
