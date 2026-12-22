import { useState, useEffect, useRef } from 'react';
import { X, Calendar, Clock, Folder, ExternalLink, User } from 'lucide-react';
import PriorityBadge from './PriorityBadge';
import StatusBadge from './StatusBadge';

/**
 * 🎓 TEACHING MOMENT: Task Details Modal Architecture & User Experience
 * 
 * Separating task details into a standalone modal provides a focused, high-density view
 * without cluttering the primary Task Table or forcing page navigation.
 * 
 * Key UX & Technical Implementations:
 * 1. Line Break & Formatting Preservation: Uses `whitespace-pre-wrap break-words` to preserve user formatting.
 * 2. Smart Truncation: Auto-truncates descriptions exceeding 500 characters with an interactive toggle.
 * 3. GitHub Assignee Cards: Displays stacked/individual assignees with direct links to external GitHub profiles.
 * 4. Accessibility & Focus Trap: Listens for ESC key events and handles backdrop overlay dismissals cleanly.
 */
export default function TaskDetailsModal({ isOpen, task, onClose, onEdit }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const modalRef = useRef(null);

  // Close on ESC key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Focus trap / auto-focus modal when opened
  useEffect(() => {
    if (isOpen && modalRef.current) {
      modalRef.current.focus();
    }
  }, [isOpen]);

  if (!isOpen || !task) return null;

  const title = task.title || task.name || 'Untitled Task';
  const description = task.description || 'No description provided.';
  const projectName = task.project?.name || task.projectName || 'General';
  const priority = task.priority || 'Medium';
  const status = task.status || 'Todo';
  const progressVal = typeof task.progress === 'number' ? task.progress : (status === 'Completed' ? 100 : 0);

  const formattedDueDate = task.dueDate
    ? new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : 'No due date';

  const formattedCreatedAt = task.createdAt
    ? new Date(task.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })
    : 'N/A';

  const formattedUpdatedAt = task.updatedAt
    ? new Date(task.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })
    : 'N/A';

  // Normalize assignees list (supports array or legacy single assignee)
  let assigneesList = [];
  if (Array.isArray(task.assignees) && task.assignees.length > 0) {
    assigneesList = task.assignees;
  } else if (task.githubUsername || task.githubAvatar) {
    assigneesList = [
      {
        username: task.githubUsername,
        avatar: task.githubAvatar,
        profile: task.githubProfile,
      },
    ];
  } else if (task.assignedTo) {
    assigneesList = [
      {
        username: task.assignedTo.name || 'Assigned User',
        avatar: task.assignedTo.avatar || '',
        profile: '',
      },
    ];
  }

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  const isLongDescription = description.length > 500;
  const displayedDescription = isLongDescription && !isExpanded
    ? description.slice(0, 500) + '...'
    : description;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-details-title"
      tabIndex={-1}
      ref={modalRef}
      onClick={handleBackdropClick}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 outline-none"
    >
      <div className="relative w-full max-w-2xl rounded-2xl bg-white shadow-2xl shadow-slate-900/20 border border-gray-100 flex flex-col max-h-[90vh]">
        
        {/* Header (GitHub Issue style) */}
        <div className="flex items-start justify-between border-b border-gray-100 px-6 py-5">
          <div className="space-y-1.5 pr-4">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">
                <Folder size={12} className="text-slate-400" />
                {projectName}
              </span>
              <PriorityBadge priority={priority} />
              <StatusBadge status={status} />
            </div>
            <h2 id="task-details-title" className="text-xl font-bold text-slate-900 leading-snug">
              {title}
            </h2>
          </div>
          
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details modal"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 shrink-0"
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="overflow-y-auto px-6 py-5 space-y-6 flex-1">

          {/* Description Section */}
          <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Description</h3>
            <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap break-words">
              {displayedDescription}
            </div>
            {isLongDescription && (
              <button
                type="button"
                onClick={() => setIsExpanded(!isExpanded)}
                className="mt-3 text-xs font-bold text-primary-600 hover:text-primary-700 hover:underline"
              >
                {isExpanded ? 'Show Less' : 'Show More'}
              </button>
            )}
          </div>

          {/* Metadata Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 rounded-xl border border-gray-100 p-4 bg-white shadow-sm">
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Progress</span>
              <div className="mt-1 flex items-center gap-2">
                <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-primary-600 rounded-full transition-all duration-300"
                    style={{ width: `${progressVal}%` }}
                  />
                </div>
                <span className="text-xs font-bold text-slate-700">{progressVal}%</span>
              </div>
            </div>

            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Due Date</span>
              <div className="mt-1 flex items-center gap-1 text-xs font-semibold text-slate-700">
                <Calendar size={13} className="text-slate-400 shrink-0" />
                <span>{formattedDueDate}</span>
              </div>
            </div>

            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Created</span>
              <div className="mt-1 flex items-center gap-1 text-xs font-semibold text-slate-700">
                <Clock size={13} className="text-slate-400 shrink-0" />
                <span>{formattedCreatedAt}</span>
              </div>
            </div>

            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Updated</span>
              <div className="mt-1 flex items-center gap-1 text-xs font-semibold text-slate-700">
                <Clock size={13} className="text-slate-400 shrink-0" />
                <span>{formattedUpdatedAt}</span>
              </div>
            </div>
          </div>

          {/* GitHub Assignees Section */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              GitHub Assignees ({assigneesList.length})
            </h3>
            {assigneesList.length === 0 ? (
              <p className="text-xs text-slate-400 italic">No assignees associated with this task.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {assigneesList.map((assignee, idx) => {
                  const username = assignee.githubUsername || assignee.username || assignee.login || 'User';
                  const avatar = assignee.githubAvatar || assignee.avatar || assignee.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`;
                  const profile = assignee.githubProfile || assignee.profile || assignee.html_url || `https://github.com/${username}`;

                  return (
                    <div
                      key={username + idx}
                      className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-3 shadow-sm hover:border-indigo-200 transition"
                    >
                      <div className="flex items-center gap-3">
                        {avatar ? (
                          <img
                            src={avatar}
                            alt={username}
                            className="h-9 w-9 rounded-full object-cover border border-gray-100 shadow-sm"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(username)}`;
                            }}
                          />
                        ) : (
                          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                            <User size={18} />
                          </div>
                        )}
                        <div>
                          <p className="text-xs font-bold text-slate-800">@{username}</p>
                          <span className="text-[10px] text-slate-400">GitHub Collaborator</span>
                        </div>
                      </div>

                      {profile && (
                        <a
                          href={profile}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-md bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-primary-600 hover:bg-primary-50 transition"
                        >
                          Profile <ExternalLink size={12} />
                        </a>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between border-t border-gray-100 px-6 py-4 bg-slate-50/50 rounded-b-2xl">
          <span className="text-xs text-slate-400 font-medium">Task ID: {task._id || task.id}</span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 shadow-sm hover:bg-slate-50 transition"
            >
              Close
            </button>
            {onEdit && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEdit(task);
                }}
                className="rounded-lg bg-primary-600 px-5 py-2 text-xs font-bold text-white shadow-md shadow-primary-600/20 hover:bg-primary-700 transition"
              >
                Edit Task
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
