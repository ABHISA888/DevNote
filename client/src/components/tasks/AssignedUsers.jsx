import { useState } from 'react';

/**
 * 🎓 TEACHING MOMENT: Efficient Render & UX for Stacked GitHub Assignees
 * 
 * Displaying multi-assignee avatars in high-density table views requires balancing space
 * efficiency with clear visual feedback:
 * 1. Stacked Avatar Layout: Uses overlapping negative margins (`-ml-2`) to show up to 3 avatars compactly.
 * 2. Overflow Badge (`+N`): Displays remaining count badge when total assignees exceed the limit.
 * 3. Hover Tooltip Popover: Renders a floating popover on hover listing all collaborator usernames.
 * 4. Backward Compatibility: Seamlessly handles legacy single-assignee fields and fallback states.
 */
export default function AssignedUsers({ githubUsername, githubAvatar, githubProfile, assignees = [] }) {
  const [isHovered, setIsHovered] = useState(false);

  // Normalize list of assignees
  let list = [];
  if (Array.isArray(assignees) && assignees.length > 0) {
    list = assignees;
  } else if (githubUsername || githubAvatar) {
    list = [
      {
        username: githubUsername,
        avatar: githubAvatar,
        profile: githubProfile,
      },
    ];
  }

  if (list.length === 0) {
    return <span className="text-xs font-semibold text-slate-400">Unassigned</span>;
  }

  const maxVisible = 3;
  const visibleUsers = list.slice(0, maxVisible);
  const remainingCount = list.length - maxVisible;

  const allUsernames = list
    .map((u) => u.githubUsername || u.username || u.name || u.login || 'User')
    .filter(Boolean);

  return (
    <div
      className="relative inline-flex items-center"
      onMouseEnter={() => setIsHovered(true)}
      aria-label={`Assigned to: ${allUsernames.join(', ')}`}
    >
      <div className="flex items-center -space-x-2">
        {visibleUsers.map((user, idx) => {
          const username = user.githubUsername || user.username || user.name || user.login || 'User';
          const avatar = user.githubAvatar || user.avatar || user.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`;

          return (
            <div
              key={username + idx}
              className="relative inline-block h-7 w-7 rounded-full border-2 border-white bg-slate-100 shadow-sm overflow-hidden"
              title={`@${username}`}
            >
              {avatar ? (
                <img
                  src={avatar}
                  alt={username}
                  className="h-full w-full object-cover"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(username)}`;
                  }}
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-slate-200 text-slate-600 text-[10px] font-bold">
                  {username.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
          );
        })}

        {remainingCount > 0 && (
          <div
            className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-indigo-50 text-[10px] font-bold text-indigo-600 shadow-sm"
            title={`${remainingCount} more assignee${remainingCount > 1 ? 's' : ''}`}
          >
            +{remainingCount}
          </div>
        )}
      </div>

      {/* Hover Popover Tooltip */}
      {allUsernames.length > 0 && (
        <div
          className={`absolute left-0 bottom-full mb-2 z-50 pointer-events-none rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white shadow-xl transition-all duration-150 whitespace-nowrap ${
            isHovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-1 pointer-events-none'
          }`}
        >
          <div className="space-y-0.5">
            {allUsernames.map((uname, i) => (
              <div key={uname + i} className="flex items-center gap-1.5 text-[11px]">
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
                <span>@{uname}</span>
              </div>
            ))}
          </div>
          <div className="absolute left-3 top-full h-0 w-0 border-x-4 border-x-transparent border-t-4 border-t-slate-900" />
        </div>
      )}
    </div>
  );
}
