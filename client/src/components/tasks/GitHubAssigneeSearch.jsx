import { useState, useEffect } from 'react';
import { Search, X, ExternalLink } from 'lucide-react';
import axios from 'axios';

/**
 * 🎓 TEACHING MOMENT: Reusable GitHub Assignee Search & Management
 * 
 * Extracting GitHub user search into a dedicated component avoids duplicating
 * search, debouncing, and selection logic across CreateTaskModal and EditTaskModal.
 * 
 * UX Highlights:
 * - Live debounced search against GitHub Search API with local server proxy fallback.
 * - Multi-assignee pill rendering with avatar, @username, profile link, and quick removal.
 * - Prevents adding duplicate assignees.
 */
export default function GitHubAssigneeSearch({ assignees = [], onAddAssignee, onRemoveAssignee }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  // Debounced search for GitHub users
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
          // Use authenticated backend server proxy first (includes GITHUB_TOKEN header)
          const res = await axios.get(
            `/api/projects/github/search?q=${encodeURIComponent(searchQuery.trim())}`
          );
          items = res.data?.items || [];
        } catch {
          // Fallback to direct GitHub Search API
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

    // Check if user is already assigned
    const exists = assignees.some((a) => {
      const u = a.githubUsername || a.username || a.login || '';
      return u.toLowerCase() === username.toLowerCase();
    });

    if (!exists) {
      const avatar = user.avatar_url || user.avatar || user.githubAvatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`;
      const profile = user.html_url || user.profile || user.githubProfile || `https://github.com/${username}`;

      onAddAssignee({
        githubUsername: username,
        githubAvatar: avatar,
        githubProfile: profile,
        username: username,
        avatar: avatar,
        profile: profile,
      });
    }

    setSearchQuery('');
    setSearchResults([]);
  };

  return (
    <div className="space-y-3">
      <label className="block text-xs font-bold text-slate-700">
        GitHub Assignees (Multi-Assignee)
      </label>

      {/* Selected Assignees List */}
      {assignees.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-indigo-100 bg-indigo-50/50 p-2.5">
          {assignees.map((user, idx) => {
            const username = user.username || user.login || 'User';
            const avatar = user.avatar || user.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`;
            const profile = user.profile || user.html_url || `https://github.com/${username}`;

            return (
              <div
                key={username + idx}
                className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white py-1 pl-1.5 pr-2.5 shadow-sm"
              >
                <img
                  src={avatar}
                  alt={username}
                  className="h-6 w-6 rounded-full object-cover border border-slate-100"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(username)}`;
                  }}
                />
                <span className="text-xs font-bold text-slate-800">@{username}</span>
                {profile && (
                  <a
                    href={profile}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="text-slate-400 hover:text-primary-600 transition"
                    title="View GitHub Profile"
                  >
                    <ExternalLink size={11} />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => onRemoveAssignee(username)}
                  className="ml-0.5 text-slate-400 hover:text-red-500 transition rounded-full p-0.5"
                  title="Remove Assignee"
                >
                  <X size={12} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Search Input Box */}
      <div className="relative">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search GitHub username to add assignee..."
          className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50 px-3 pr-9 text-xs font-semibold text-slate-700 outline-none transition focus:border-primary-400 focus:bg-white focus:ring-2 focus:ring-primary-100"
        />
        <Search size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />

        {/* Dropdown Results */}
        {searchQuery.trim().length >= 2 && (
          <div className="absolute left-0 right-0 top-full z-50 mt-1 max-h-48 overflow-y-auto rounded-lg border border-gray-200 bg-white p-1 shadow-xl">
            {isSearching ? (
              <div className="p-3 text-center text-xs font-semibold text-slate-400">Searching GitHub...</div>
            ) : searchResults.length === 0 ? (
              <div className="p-3 text-center text-xs text-slate-400">No GitHub users found</div>
            ) : (
              searchResults.map((user) => (
                <button
                  key={user.id || user.login}
                  type="button"
                  onClick={() => handleSelectUser(user)}
                  className="flex w-full items-center gap-2.5 rounded-md p-2 text-left hover:bg-indigo-50 transition"
                >
                  <img
                    src={user.avatar_url || user.avatar}
                    alt={user.login}
                    className="h-6 w-6 rounded-full object-cover"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(user.login || 'user')}`;
                    }}
                  />
                  <span className="text-xs font-bold text-slate-800">@{user.login}</span>
                </button>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
