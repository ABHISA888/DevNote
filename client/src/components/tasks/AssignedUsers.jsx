import { useState } from 'react';
import { extractTaskAssignees } from './taskUtils';

export default function AssignedUsers({
  task,
  githubUsername,
  githubAvatar,
  githubProfile,
  assignees = [],
  maxVisible = 3,
}) {
  const [isHovered, setIsHovered] = useState(false);

  const list = extractTaskAssignees(
    task || { githubUsername, githubAvatar, githubProfile, assignees }
  );

  if (list.length === 0) {
    return (
      <span className="font-mono text-[11px] text-[var(--dn-text-muted)]">
        Unassigned
      </span>
    );
  }

  const visibleUsers = list.slice(0, maxVisible);
  const remainingCount = list.length - maxVisible;
  const allUsernames = list.map((u) => u.username);

  return (
    <div
      className="relative inline-flex items-center"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      aria-label={`Assigned to: ${allUsernames.join(', ')}`}
    >
      <div className="flex items-center -space-x-2">
        {visibleUsers.map((user, idx) => (
          <div
            key={`${user.username}-${idx}`}
            className="relative inline-block h-6 w-6 overflow-hidden rounded-full border-2 border-[var(--dn-bg-surface)] bg-[var(--dn-bg-elevated)] shadow-[var(--dn-shadow-xs)]"
            title={`@${user.username}`}
          >
            <img
              src={user.avatar}
              alt={user.username}
              className="h-full w-full object-cover"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(
                  user.username
                )}`;
              }}
            />
          </div>
        ))}

        {remainingCount > 0 && (
          <div
            className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-[var(--dn-bg-surface)] bg-[var(--dn-brand-primary-subtle)] font-mono text-[10px] font-semibold text-[var(--dn-brand-primary-text)] shadow-[var(--dn-shadow-xs)]"
            title={`${remainingCount} more assignee${remainingCount > 1 ? 's' : ''}`}
          >
            +{remainingCount}
          </div>
        )}
      </div>

      {allUsernames.length > 0 && (
        <div
          role="tooltip"
          className={`pointer-events-none absolute bottom-full left-0 z-50 mb-2 whitespace-nowrap rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] px-2.5 py-1.5 font-mono text-[11px] font-medium text-[var(--dn-text-primary)] shadow-[var(--dn-shadow-md)] transition-all duration-150 ${
            isHovered ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-0'
          }`}
        >
          <div className="space-y-0.5">
            {allUsernames.map((uname, i) => (
              <div key={`${uname}-${i}`} className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--dn-brand-primary)]" />
                <span>@{uname}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
