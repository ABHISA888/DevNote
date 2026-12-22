import { useState, useEffect } from 'react';
import { X, Pencil, Calendar } from 'lucide-react';
import GitHubAssigneeSearch from './GitHubAssigneeSearch';

/**
 * 🎓 TEACHING MOMENT: Isolated Status & Multi-Assignee Editing in EditTaskModal
 * 
 * 1. Restricted Status Transitions: Status editing has been moved from inline table dropdowns
 *    into this modal. This ensures status changes are deliberate, contextual, and auditable.
 * 2. Multi-Assignee Search & Management: Reuses `GitHubAssigneeSearch` to allow adding or removing collaborators.
 * 3. Accessibility: Closes on ESC key press and handles backdrop click events.
 */

const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];
const STATUSES = ['Todo', 'In Progress', 'Review', 'Completed'];

const STATUS_PROGRESS = {
  'Todo': 0,
  'In Progress': 50,
  'Review': 80,
  'Completed': 100,
};

export default function EditTaskModal({ isOpen, task, onClose, onSave }) {
  const [form, setForm] = useState({});
  const [assignees, setAssignees] = useState([]);
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState('');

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

  // Sync form whenever task changes
  useEffect(() => {
    if (task) {
      setForm({
        title: task.title || task.name || '',
        description: task.description || '',
        priority: task.priority || 'Medium',
        status: task.status || 'Todo',
        dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '',
        progress: typeof task.progress === 'number' ? task.progress : (task.status === 'Completed' ? 100 : 0),
        projectName: task.project?.name || task.projectName || '',
      });
      setTags(task.labels || []);

      if (Array.isArray(task.assignees) && task.assignees.length > 0) {
        setAssignees(
          task.assignees.map((a) => {
            const uname = a.githubUsername || a.username || a.login || '';
            const av = a.githubAvatar || a.avatar || a.avatar_url || '';
            const pr = a.githubProfile || a.profile || a.html_url || '';
            return {
              githubUsername: uname,
              githubAvatar: av,
              githubProfile: pr,
              username: uname,
              avatar: av,
              profile: pr,
            };
          })
        );
      } else if (task.githubUsername) {
        const uname = task.githubUsername;
        const av = task.githubAvatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${uname}`;
        const pr = task.githubProfile || `https://github.com/${uname}`;
        setAssignees([
          {
            githubUsername: uname,
            githubAvatar: av,
            githubProfile: pr,
            username: uname,
            avatar: av,
            profile: pr,
          },
        ]);
      } else {
        setAssignees([]);
      }
    }
  }, [task]);

  if (!isOpen || !task) return null;

  const set = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleStatusChange = (newStatus) => {
    set('status', newStatus);
    set('progress', STATUS_PROGRESS[newStatus] ?? 0);
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  const handleAddTag = (e) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      setTags((prev) => [...prev, tagInput.trim()]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tag) => setTags((prev) => prev.filter((t) => t !== tag));

  const handleAddAssignee = (user) => {
    setAssignees((prev) => [...prev, user]);
  };

  const handleRemoveAssignee = (username) => {
    setAssignees((prev) =>
      prev.filter(
        (a) =>
          (a.githubUsername || a.username || a.login || '').toLowerCase() !== (username || '').toLowerCase()
      )
    );
  };

  const handleSave = () => {
    const formattedAssignees = assignees.map((a) => {
      const u = (a.githubUsername || a.username || a.login || '').trim();
      const av = (a.githubAvatar || a.avatar || a.avatar_url || '').trim();
      const pr = (a.githubProfile || a.profile || a.html_url || '').trim();
      return {
        githubUsername: u,
        githubAvatar: av,
        githubProfile: pr,
        username: u,
        avatar: av,
        profile: pr,
      };
    });

    const first = formattedAssignees[0];

    onSave({
      ...task,
      ...form,
      labels: tags,
      assignees: formattedAssignees,
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Edit Task"
      onClick={handleBackdropClick}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-in fade-in duration-150"
    >
      <div className="relative w-full max-w-lg rounded-2xl bg-white shadow-2xl shadow-slate-900/20 border border-gray-100 animate-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="flex items-start justify-between border-b border-gray-100 px-6 py-5">
          <div>
            <h2 className="text-lg font-bold text-slate-800">Edit Task</h2>
            <p className="mt-0.5 text-xs font-medium text-primary-500">
              Task ID: {task._id || task.id}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form Body */}
        <div className="max-h-[72vh] overflow-y-auto px-6 py-5 space-y-5">

          {/* Task Name */}
          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">Task Name</label>
            <div className="relative">
              <input
                type="text"
                value={form.title}
                onChange={(e) => set('title', e.target.value)}
                className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50 px-3 pr-9 text-sm font-semibold text-slate-700 outline-none transition focus:border-primary-400 focus:bg-white focus:ring-2 focus:ring-primary-100"
              />
              <Pencil size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => set('description', e.target.value)}
              className="w-full resize-none rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-primary-400 focus:bg-white focus:ring-2 focus:ring-primary-100"
            />
          </div>

          {/* Project (Read Only) & Due Date */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">Project <span className="font-normal text-slate-400">(read-only)</span></label>
              <div className="flex h-10 items-center rounded-lg border border-gray-100 bg-gray-100 px-3">
                <span className="text-xs font-semibold text-slate-500">{form.projectName || '—'}</span>
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">Due Date</label>
              <div className="relative">
                <input
                  type="date"
                  value={form.dueDate}
                  onChange={(e) => set('dueDate', e.target.value)}
                  className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50 px-3 pr-9 text-xs font-semibold text-slate-700 outline-none transition focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
                />
                <Calendar size={14} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
              </div>
            </div>
          </div>

          {/* Priority */}
          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">Priority</label>
            <div className="grid grid-cols-4 gap-2">
              {PRIORITIES.map((p) => {
                const active = form.priority === p;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => set('priority', p)}
                    className={`rounded-lg border border-gray-200 py-2 text-xs font-bold transition ${
                      active ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {p}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Status (Restricted to Modal Editing) */}
          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">Status</label>
            <div className="grid grid-cols-4 gap-2">
              {STATUSES.map((s) => {
                const active = form.status === s;
                const colorMap = {
                  'Todo': active ? 'bg-slate-700 text-white' : 'bg-white text-slate-600',
                  'In Progress': active ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600',
                  'Review': active ? 'bg-amber-600 text-white' : 'bg-white text-slate-600',
                  'Completed': active ? 'bg-emerald-600 text-white' : 'bg-white text-slate-600',
                };
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => handleStatusChange(s)}
                    className={`rounded-lg border border-gray-200 py-2 text-[11px] font-bold transition ${colorMap[s]}`}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
          </div>

          {/* GitHub Multi-Assignees */}
          <GitHubAssigneeSearch
            assignees={assignees}
            onAddAssignee={handleAddAssignee}
            onRemoveAssignee={handleRemoveAssignee}
          />

          {/* Progress */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700">Progress</label>
              <span className="text-xs font-bold text-primary-600">{form.progress}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={form.progress}
              onChange={(e) => {
                const val = Number(e.target.value);
                set('progress', val);
                if (val === 100) set('status', 'Completed');
              }}
              className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-gray-200 accent-indigo-600"
            />
          </div>

          {/* Tags */}
          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">Tags</label>
            <div className="flex min-h-[40px] flex-wrap items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="flex items-center gap-1 rounded-full bg-primary-100 px-2.5 py-0.5 text-[10px] font-bold text-primary-700"
                >
                  {tag}
                  <button type="button" onClick={() => handleRemoveTag(tag)} className="ml-0.5 text-primary-400 hover:text-primary-700">×</button>
                </span>
              ))}
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleAddTag}
                placeholder="Add tag and press Enter..."
                className="flex-1 min-w-[120px] bg-transparent text-xs text-slate-600 placeholder-slate-400 outline-none"
              />
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-gray-100 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-gray-200 bg-white px-5 py-2 text-sm font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="rounded-lg bg-primary-600 px-6 py-2 text-sm font-bold text-white shadow-md shadow-primary-600/20 transition hover:bg-primary-700 active:scale-95"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}
