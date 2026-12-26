import { useState, useEffect } from 'react';
import { Search, X, ExternalLink } from 'lucide-react';
import axios from 'axios';

/**
 * Reusable GitHub Assignee Search & Multi-Assignee Management.
 * Uses authenticated backend GitHub search proxy first with public GitHub API fallback.
 */
export default function GitHubAssigneeSearch({
  assignees = [],
  onAddAssignee,
  onRemoveAssignee,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    if (!searchQuery.trim() || searchQuery.trim().length < 2) {
      setSearchResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        let items = [];
        try {
          const res = await axios.get(
            `/api/projects/github/search?q=${encodeURIComponent(searchQuery.trim())}`
          );
          items = res.data?.items || [];
        } catch {
          const res = await axios.get(
            `https://api.github.com/search/users?q=${encodeURIComponent(searchQuery.trim())}`
          );
          items = res.data?.items || [];
        }
        setSearchResults(items.slice(0, 6));
      } catch (err) {
        console.error('Error searching GitHub users:', err);
      } finally {
        setIsSearching(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSelectUser = (user) => {
    const username = user.login || user.username || user.githubUsername;
    if (!username) return;

    const exists = assignees.some((a) => {
      const u = a.githubUsername || a.username || a.login || '';
      return u.toLowerCase() === username.toLowerCase();
    });

    if (!exists) {
      const avatar =
        user.avatar_url ||
        user.avatar ||
        user.githubAvatar ||
        `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(username)}`;
      const profile =
        user.html_url ||
        user.profile ||
        user.githubProfile ||
        `https://github.com/${encodeURIComponent(username)}`;

      onAddAssignee({
        githubUsername: username,
        githubAvatar: avatar,
        githubProfile: profile,
        username,
        avatar,
        profile,
      });
    }

    setSearchQuery('');
    setSearchResults([]);
  };

  return (
    <div className="space-y-2.5">
      <label
        htmlFor="task-github-assignee-search"
        className="block text-xs font-medium text-[var(--dn-text-secondary)]"
      >
        GitHub Assignees
      </label>

      {assignees.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] p-2.5">
          {assignees.map((user, idx) => {
            const username = user.githubUsername || user.username || user.login || 'User';
            const avatar =
              user.githubAvatar ||
              user.avatar ||
              user.avatar_url ||
              `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(username)}`;
            const profile =
              user.githubProfile ||
              user.profile ||
              user.html_url ||
              `https://github.com/${encodeURIComponent(username)}`;

            return (
              <div
                key={`${username}-${idx}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] py-1 pl-1.5 pr-2"
              >
                <img
                  src={avatar}
                  alt={username}
                  className="h-5 w-5 rounded-full border border-[var(--dn-border-subtle)] object-cover"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(username)}`;
                  }}
                />
                <span className="font-mono text-[11px] font-medium text-[var(--dn-text-primary)]">
                  @{username}
                </span>
                {profile && (
                  <a
                    href={profile}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="rounded p-0.5 text-[var(--dn-text-muted)] transition-colors hover:text-[var(--dn-brand-primary-text)]"
                    title={`View @${username} on GitHub`}
                    aria-label={`View @${username} on GitHub`}
                  >
                    <ExternalLink size={11} aria-hidden="true" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => onRemoveAssignee(username)}
                  className="rounded-full p-0.5 text-[var(--dn-text-muted)] transition-colors hover:bg-[var(--dn-status-danger-bg)] hover:text-[var(--dn-status-danger)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
                  title={`Remove @${username}`}
                  aria-label={`Remove @${username}`}
                >
                  <X size={12} aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      <div className="relative">
        <input
          id="task-github-assignee-search"
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search GitHub username (min 2 chars)..."
          className="h-9 w-full rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] px-3 pr-9 text-xs font-medium text-[var(--dn-text-primary)] placeholder:text-[var(--dn-text-muted)] outline-none transition-colors focus:border-[var(--dn-border-focus)] focus:bg-[var(--dn-bg-surface)]"
        />
        <Search
          size={14}
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--dn-text-muted)]"
        />

        {searchQuery.trim().length >= 2 && (
          <div className="absolute left-0 right-0 top-full z-50 mt-1 max-h-48 overflow-y-auto rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] p-1 shadow-[var(--dn-shadow-md)]">
            {isSearching ? (
              <div className="p-3 text-center text-xs text-[var(--dn-text-muted)]">
                Searching GitHub...
              </div>
            ) : searchResults.length === 0 ? (
              <div className="p-3 text-center text-xs text-[var(--dn-text-muted)]">
                No GitHub users found
              </div>
            ) : (
              searchResults.map((user) => (
                <button
                  key={user.id || user.login}
                  type="button"
                  onClick={() => handleSelectUser(user)}
                  className="flex w-full items-center gap-2.5 rounded-[var(--dn-radius-md)] p-2 text-left transition-colors hover:bg-[var(--dn-bg-elevated)] focus-visible:bg-[var(--dn-bg-elevated)] focus-visible:outline-none"
                >
                  <img
                    src={user.avatar_url || user.avatar}
                    alt={user.login}
                    className="h-6 w-6 rounded-full border border-[var(--dn-border-subtle)] object-cover"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(user.login || 'user')}`;
                    }}
                  />
                  <span className="font-mono text-xs font-medium text-[var(--dn-text-primary)]">
                    @{user.login}
                  </span>
                </button>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
