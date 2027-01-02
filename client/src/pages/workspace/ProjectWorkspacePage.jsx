import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, GitCommit, Rocket, Settings } from 'lucide-react';
import { motion, MotionConfig } from 'motion/react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

import WorkspaceHeader from '../../components/workspace/WorkspaceHeader';
import ProjectHeader from '../../components/workspace/ProjectHeader';
import ProjectStats from '../../components/workspace/ProjectStats';
import WorkspaceTabs from '../../components/workspace/WorkspaceTabs';
import WorkspaceFooter from '../../components/workspace/WorkspaceFooter';
import ComingSoonTab from '../../components/workspace/ComingSoonTab';
import ErrorState from '../../components/common/ErrorState';

import ProjectSummary from '../../components/workspace/ProjectSummary';
import CompletionCard from '../../components/workspace/CompletionCard';
import UpcomingDeadlines from '../../components/workspace/UpcomingDeadlines';
import RecentActivity from '../../components/workspace/RecentActivity';

import TimelineAlertsCard from '../../components/workspace/TimelineAlertsCard';
import ConnectedResourcesCard from '../../components/workspace/ConnectedResourcesCard';
import GithubStatsCard from '../../components/workspace/GithubStatsCard';
import GithubTimelineCard from '../../components/workspace/GithubTimelineCard';
import TechnologyStackCard from '../../components/workspace/TechnologyStackCard';
import TeamMembersCard from '../../components/workspace/TeamMembersCard';

import NotesTab from '../../components/workspace/notes/NotesTab';
import UnsavedNotesGuardModal from '../../components/workspace/notes/UnsavedNotesGuardModal';
import { WORKSPACE_TABS } from '../../constants/workspaceData';
import EnvironmentTab from '../../components/workspace/environment/EnvironmentTab';
import ReadmeTab from '../../components/workspace/readme/ReadmeTab';
import TasksTab from '../../components/workspace/tasks/TasksTab';
import APIPage from '../../components/workspace/api/APIPage';

import MembersModal from '../../components/workspace/MembersModal';
import EditProjectModal from '../../components/workspace/EditProjectModal';
import DeleteProjectModal from '../../components/workspace/DeleteProjectModal';

import { projectService } from '../../services/api/projectService';
import { taskService } from '../../services/api/taskService';
import { dashboardContainerVariants, dashboardSectionVariants, DN_EASE } from '../../components/motion';

const VALID_WORKSPACE_TAB_IDS = new Set(WORKSPACE_TABS.map((t) => t.id));

const COMING_SOON_TABS = {
  settings: {
    title: 'Workspace Settings',
    description: 'Manage project-level preferences, permissions, notifications, and lifecycle actions.',
    icon: Settings,
    features: [
      'Project Preferences',
      'Team Permissions',
      'Notification Settings',
      'Archive Project',
    ],
  },
};

function WorkspaceSkeleton() {
  return (
    <div aria-label="Loading workspace" role="status" className="flex-1">
      <div className="border-b border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] pb-6 pt-6">
        <div className="mx-auto max-w-7xl space-y-5 px-4 sm:px-6 lg:px-8">
          <div className="h-16 w-full animate-pulse rounded-[var(--dn-radius-lg)] bg-[var(--dn-bg-elevated)]" />
          <div className="h-16 w-full animate-pulse rounded-[var(--dn-radius-lg)] bg-[var(--dn-bg-elevated)]" />
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <div className="h-64 animate-pulse rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)]" />
            <div className="h-44 animate-pulse rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)]" />
          </div>
          <div className="space-y-6 lg:col-span-4">
            <div className="h-52 animate-pulse rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)]" />
            <div className="h-52 animate-pulse rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)]" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProjectWorkspacePage() {
  const { user: currentUser } = useAuth();
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialUrlTab = searchParams.get('tab');
  const resolvedInitialTab = VALID_WORKSPACE_TAB_IDS.has(initialUrlTab)
    ? initialUrlTab
    : 'overview';
  const deepLinkTaskId = searchParams.get('taskId') || null;

  const [activeTab, setActiveTab] = useState(resolvedInitialTab);
  const [visitedTabs, setVisitedTabs] = useState(() =>
    resolvedInitialTab === 'overview'
      ? new Set(['overview'])
      : new Set(['overview', resolvedInitialTab])
  );
  const [project, setProject] = useState(null);
  const [projectTasks, setProjectTasks] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [isMembersModalOpen, setIsMembersModalOpen] = useState(false);
  const [isEditProjectModalOpen, setIsEditProjectModalOpen] = useState(false);
  const [isDeleteProjectModalOpen, setIsDeleteProjectModalOpen] = useState(false);

  // Stage 4A: Notes Tab & In-Workspace Navigation Protection
  const notesRef = useRef(null);
  const guardSessionRef = useRef(0);
  const activeFlushTokenRef = useRef(0);
  const discardRequestedRef = useRef(false);
  const isFlushingRef = useRef(false);
  const expectedSearchRef = useRef(searchParams.toString());
  const activeTabRef = useRef(resolvedInitialTab);
  activeTabRef.current = activeTab;
  const [pendingNotesInfo, setPendingNotesInfo] = useState({
    hasPendingChanges: false,
    pendingCount: 0,
    pendingNotes: [],
  });
  const [pendingLeaveAction, setPendingLeaveAction] = useState(null);
  const pendingLeaveActionRef = useRef(null);
  pendingLeaveActionRef.current = pendingLeaveAction;
  const [isRetryingSave, setIsRetryingSave] = useState(false);
  // Tracks per-note outcomes when the user confirms Discard while HTTP saves are active
  const [inFlightDiscardTrackers, setInFlightDiscardTrackers] = useState([]);

  const comingSoonTab = COMING_SOON_TABS[activeTab];

  const executeNavigation = useCallback(
    (action) => {
      if (!action) return;
      if (action.type === 'route') {
        navigate(action.target);
        return;
      }
      setActiveTab(action.target);
      setVisitedTabs((prev) => {
        if (prev.has(action.target)) return prev;
        const next = new Set(prev);
        next.add(action.target);
        return next;
      });
      if (action.type === 'history_tab' && action.searchParams) {
        const nextParams = new URLSearchParams(action.searchParams);
        expectedSearchRef.current = nextParams.toString();
        setSearchParams(nextParams, { replace: true });
      } else {
        setSearchParams((prev) => {
          const next = new URLSearchParams(prev);
          if (action.target === 'overview') {
            next.delete('tab');
          } else {
            next.set('tab', action.target);
          }
          next.delete('taskId');
          expectedSearchRef.current = next.toString();
          return next;
        });
      }
    },
    [navigate, setSearchParams]
  );

  const handleClearDeepLinkTask = useCallback(() => {
    setSearchParams(
      (prev) => {
        if (!prev.has('taskId')) return prev;
        const next = new URLSearchParams(prev);
        next.delete('taskId');
        expectedSearchRef.current = next.toString();
        return next;
      },
      { replace: true }
    );
  }, [setSearchParams]);

  const requestProtectedNavigation = useCallback(
    async (action) => {
      if (!action) return;
      if (action.type === 'tab' && action.target === activeTab) return;

      const hasPending =
        activeTab === 'notes' && Boolean(notesRef.current?.hasPendingChanges());

      if (!hasPending) {
        executeNavigation(action);
        return;
      }

      if (isFlushingRef.current) return;
      const session = ++guardSessionRef.current;
      const flushToken = ++activeFlushTokenRef.current;
      discardRequestedRef.current = false;
      setInFlightDiscardTrackers([]);
      isFlushingRef.current = true;
      setIsRetryingSave(true);

      try {
        const flushed = await notesRef.current.flushAll();
        if (guardSessionRef.current !== session) return;
        if (flushed && !discardRequestedRef.current) {
          guardSessionRef.current += 1;
          setPendingLeaveAction(null);
          executeNavigation(action);
          return;
        }
        setPendingLeaveAction(action);
      } finally {
        if (activeFlushTokenRef.current === flushToken) {
          isFlushingRef.current = false;
          setIsRetryingSave(false);
        }
      }
    },
    [activeTab, executeNavigation]
  );

  const handleTabChange = useCallback(
    (tabId) => {
      const tabMeta = WORKSPACE_TABS.find((t) => t.id === tabId);
      void requestProtectedNavigation({
        type: 'tab',
        target: tabId,
        label: tabMeta ? `${tabMeta.label} tab` : 'another section',
      });
    },
    [requestProtectedNavigation]
  );

  const handleRouteLeave = useCallback(
    (path) => {
      const label = path === '/dashboard' ? 'Command Dashboard' : 'All Projects Studio';
      void requestProtectedNavigation({
        type: 'route',
        target: path,
        label,
      });
    },
    [requestProtectedNavigation]
  );

  const handleGuardRetry = useCallback(async () => {
    if (!pendingLeaveAction || isFlushingRef.current) return;
    const session = guardSessionRef.current;
    const flushToken = ++activeFlushTokenRef.current;
    discardRequestedRef.current = false;
    setInFlightDiscardTrackers((prev) => prev.filter((t) => t.state === 'saved'));
    isFlushingRef.current = true;
    setIsRetryingSave(true);
    try {
      const flushed = await notesRef.current?.flushAll();
      if (guardSessionRef.current !== session) return;
      if (discardRequestedRef.current) return;
      if (flushed) {
        const action = pendingLeaveAction;
        guardSessionRef.current += 1;
        setPendingLeaveAction(null);
        setInFlightDiscardTrackers([]);
        executeNavigation(action);
      }
    } finally {
      if (activeFlushTokenRef.current === flushToken) {
        isFlushingRef.current = false;
        setIsRetryingSave(false);
      }
    }
  }, [pendingLeaveAction, executeNavigation]);

  const handleGuardDiscard = useCallback(() => {
    if (!pendingLeaveAction) return;
    if (inFlightDiscardTrackers.some((t) => t.state === 'saving')) return;

    const pendingSnapshot = new Map(
      pendingNotesInfo.pendingNotes.map((n) => [String(n.noteId), n])
    );

    discardRequestedRef.current = true;
    const result = notesRef.current?.discardAllPending() || {
      discardedIds: [],
      skippedInFlightIds: [],
    };

    const discardedSet = new Set(result.discardedIds.map(String));

    if (result.skippedInFlightIds.length > 0) {
      setInFlightDiscardTrackers((prev) => {
        const nextById = new Map(
          prev.filter((item) => !discardedSet.has(item.noteId)).map((item) => [item.noteId, item])
        );
        result.skippedInFlightIds.forEach((rawId) => {
          const noteId = String(rawId);
          const match = pendingSnapshot.get(noteId);
          nextById.set(noteId, {
            noteId,
            title: match?.title || nextById.get(noteId)?.title || 'Untitled Note',
            state: 'saving',
            error: null,
          });
        });
        return Array.from(nextById.values());
      });
      return;
    }

    // Remove newly discarded failed/unsaved notes while preserving any note that
    // had already completed saving instead of being discarded in this dialog session.
    const remainingTrackers = inFlightDiscardTrackers.filter(
      (item) => !discardedSet.has(item.noteId)
    );
    if (remainingTrackers.length !== inFlightDiscardTrackers.length) {
      setInFlightDiscardTrackers(remainingTrackers);
    }

    const hasSavedInsteadOfDiscarded = remainingTrackers.some((t) => t.state === 'saved');
    if (hasSavedInsteadOfDiscarded || notesRef.current?.hasPendingChanges()) {
      return;
    }

    const action = pendingLeaveAction;
    guardSessionRef.current += 1;
    activeFlushTokenRef.current += 1;
    discardRequestedRef.current = false;
    isFlushingRef.current = false;
    setIsRetryingSave(false);
    setPendingLeaveAction(null);
    setInFlightDiscardTrackers([]);
    executeNavigation(action);
  }, [pendingLeaveAction, inFlightDiscardTrackers, pendingNotesInfo.pendingNotes, executeNavigation]);

  const handleGuardContinue = useCallback(() => {
    if (!pendingLeaveAction || isFlushingRef.current) return;
    if (inFlightDiscardTrackers.some((t) => t.state === 'saving')) return;
    if (notesRef.current?.hasPendingChanges()) return;

    const action = pendingLeaveAction;
    guardSessionRef.current += 1;
    activeFlushTokenRef.current += 1;
    discardRequestedRef.current = false;
    setPendingLeaveAction(null);
    setInFlightDiscardTrackers([]);
    executeNavigation(action);
  }, [pendingLeaveAction, inFlightDiscardTrackers, executeNavigation]);

  const handleGuardStay = useCallback(() => {
    guardSessionRef.current += 1;
    activeFlushTokenRef.current += 1;
    discardRequestedRef.current = false;
    isFlushingRef.current = false;
    setIsRetryingSave(false);
    setPendingLeaveAction(null);
    setInFlightDiscardTrackers([]);
  }, []);

  // Track each skipped in-flight save independently until settled; never auto-navigate
  // when a save completed instead of being discarded.
  useEffect(() => {
    if (!pendingLeaveAction || inFlightDiscardTrackers.length === 0) return;

    const currentMap = new Map(
      pendingNotesInfo.pendingNotes.map((n) => [String(n.noteId), n])
    );

    setInFlightDiscardTrackers((prev) => {
      let changed = false;
      const next = prev.map((tracker) => {
        const match = currentMap.get(tracker.noteId);
        if (match) {
          const nextTitle = match.title || tracker.title;
          const nextState =
            match.status === 'saving'
              ? 'saving'
              : match.status === 'error'
                ? 'error'
                : 'unsaved';
          const nextError =
            match.status === 'error' ? match.error || 'Failed to save changes.' : null;
          if (
            tracker.title !== nextTitle ||
            tracker.state !== nextState ||
            tracker.error !== nextError
          ) {
            changed = true;
            return { noteId: tracker.noteId, title: nextTitle, state: nextState, error: nextError };
          }
          return tracker;
        }

        if (tracker.state === 'saving') {
          changed = true;
          return { ...tracker, state: 'saved', error: null };
        }
        return tracker;
      });
      return changed ? next : prev;
    });
  }, [pendingLeaveAction, pendingNotesInfo, inFlightDiscardTrackers.length]);

  const savingInFlightNotes = useMemo(
    () => inFlightDiscardTrackers.filter((t) => t.state === 'saving'),
    [inFlightDiscardTrackers]
  );

  const savedInFlightNotes = useMemo(
    () => inFlightDiscardTrackers.filter((t) => t.state === 'saved'),
    [inFlightDiscardTrackers]
  );

  const fetchWorkspaceData = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    setError(null);

    const [projRes, teamRes, tasksRes] = await Promise.allSettled([
      projectService.getProjectById(projectId),
      projectService.getTeam(projectId),
      taskService.getProjectTasks(projectId),
    ]);

    if (projRes.status === 'fulfilled') {
      const res = projRes.value;
      if (res?.success) {
        setProject(res.data);
      } else {
        const errMessage = res?.message || 'Failed to retrieve project details.';
        setError({ status: 500, message: errMessage });
        toast.error(errMessage);
      }
    } else {
      const err = projRes.reason;
      const status = err?.response?.status || 500;
      const message = err?.response?.data?.message || err?.message || 'Server connection error';
      setError({ status, message });
      toast.error(message);
    }

    if (teamRes.status === 'fulfilled' && teamRes.value?.success) {
      setTeamMembers(teamRes.value.data || []);
    } else {
      setTeamMembers([]);
    }

    if (tasksRes.status === 'fulfilled') {
      const tRes = tasksRes.value;
      setProjectTasks(tRes?.data || tRes?.tasks || []);
    } else {
      setProjectTasks([]);
    }

    setLoading(false);
  }, [projectId]);

  const searchParamsRef = useRef(searchParams);
  searchParamsRef.current = searchParams;

  useEffect(() => {
    const tabParam = searchParamsRef.current.get('tab');
    const initialTab = VALID_WORKSPACE_TAB_IDS.has(tabParam) ? tabParam : 'overview';
    expectedSearchRef.current = searchParamsRef.current.toString();
    setVisitedTabs(
      initialTab === 'overview'
        ? new Set(['overview'])
        : new Set(['overview', initialTab])
    );
    setActiveTab(initialTab);
    fetchWorkspaceData();
  }, [fetchWorkspaceData]);

  // Keep activeTab in sync with URL searchParams (notification deep links & browser Back/Forward),
  // routing external tab changes away from an unsaved Notes tab through the existing guard.
  useEffect(() => {
    const currentSearchStr = searchParams.toString();
    const tabParam = searchParams.get('tab');
    const targetTab = VALID_WORKSPACE_TAB_IDS.has(tabParam) ? tabParam : 'overview';

    if (expectedSearchRef.current === currentSearchStr) {
      setActiveTab((prev) => (prev === targetTab ? prev : targetTab));
      setVisitedTabs((prev) => {
        if (prev.has(targetTab)) return prev;
        const next = new Set(prev);
        next.add(targetTab);
        return next;
      });
      return;
    }

    const currentTab = activeTabRef.current;
    if (
      currentTab === 'notes' &&
      targetTab !== 'notes' &&
      notesRef.current?.hasPendingChanges()
    ) {
      const requestedSearch = new URLSearchParams(searchParams);
      const restoreNotesParams = new URLSearchParams();
      restoreNotesParams.set('tab', 'notes');
      expectedSearchRef.current = restoreNotesParams.toString();
      setSearchParams(restoreNotesParams, { replace: true });

      if (!pendingLeaveActionRef.current && !isFlushingRef.current) {
        const tabMeta = WORKSPACE_TABS.find((t) => t.id === targetTab);
        void requestProtectedNavigation({
          type: 'history_tab',
          target: targetTab,
          searchParams: requestedSearch,
          label: tabMeta ? `${tabMeta.label} tab` : 'another section',
        });
      }
      return;
    }

    expectedSearchRef.current = currentSearchStr;
    setActiveTab((prev) => (prev === targetTab ? prev : targetTab));
    setVisitedTabs((prev) => {
      if (prev.has(targetTab)) return prev;
      const next = new Set(prev);
      next.add(targetTab);
      return next;
    });
  }, [searchParams, setSearchParams, requestProtectedNavigation]);

  const handleInviteMember = (newMember) => {
    setTeamMembers((prev) => [...prev, newMember]);
  };

  const handleRemoveMember = async (memberId) => {
    try {
      const res = await projectService.removeTeamMember(projectId, memberId);
      if (res.success) {
        setTeamMembers((prev) => prev.filter((m) => m._id !== memberId));
        toast.success('Team member removed');
      } else {
        toast.error(res.message || 'Failed to remove team member');
      }
    } catch (err) {
      console.error('Error removing member:', err);
      toast.error(err.response?.data?.message || 'Failed to remove team member');
    }
  };

  const handleRoleChange = async (memberId, newRole) => {
    try {
      const res = await projectService.updateTeamMemberRole(projectId, memberId, newRole);
      if (res.success) {
        setTeamMembers((prev) => prev.map((m) => (m._id === memberId ? res.data : m)));
        toast.success('Role updated');
      } else {
        toast.error(res.message || 'Failed to update role');
      }
    } catch (err) {
      console.error('Error updating role:', err);
      toast.error(err.response?.data?.message || 'Failed to update role');
    }
  };

  const handlePinToggle = async () => {
    if (!project) return;
    const prev = project;
    setProject({ ...project, isPinned: !project.isPinned });
    try {
      const res = await projectService.pinProject(projectId);
      if (res.success) {
        setProject((curr) => ({ ...curr, ...(res.data || {}), isPinned: !prev.isPinned }));
        toast.success(!prev.isPinned ? 'Project pinned' : 'Project unpinned');
      } else {
        setProject(prev);
        toast.error(res.message || 'Failed to update pin status');
      }
    } catch (err) {
      setProject(prev);
      toast.error(err.response?.data?.message || 'Failed to update pin status');
    }
  };

  const handleFavoriteToggle = async () => {
    if (!project) return;
    const prev = project;
    setProject({ ...project, isFavorite: !project.isFavorite });
    try {
      const res = await projectService.favoriteProject(projectId);
      if (res.success) {
        setProject((curr) => ({ ...curr, ...(res.data || {}), isFavorite: !prev.isFavorite }));
        toast.success(!prev.isFavorite ? 'Added to favorites' : 'Removed from favorites');
      } else {
        setProject(prev);
        toast.error(res.message || 'Failed to update favorite status');
      }
    } catch (err) {
      setProject(prev);
      toast.error(err.response?.data?.message || 'Failed to update favorite status');
    }
  };

  const handleEditProject = async (updatedData) => {
    try {
      const res = await projectService.updateProject(projectId, updatedData);
      if (res.success) {
        setProject((prev) => ({ ...prev, ...(res.data || updatedData) }));
        toast.success('Project updated');
        return true;
      }
      toast.error(res.message || 'Failed to update project');
      return false;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update project');
      return false;
    }
  };

  const handleDeleteProject = async () => {
    try {
      const res = await projectService.deleteProject(projectId);
      if (res.success) {
        toast.success('Project deleted');
        navigate('/projects');
      } else {
        toast.error(res.message || 'Failed to delete project');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete project');
    }
  };

  const resolvedTasks = useMemo(
    () => (projectTasks.length > 0 ? projectTasks : project?.tasks || []),
    [projectTasks, project?.tasks]
  );

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col bg-[var(--dn-bg-canvas)] text-[var(--dn-text-primary)]">
        <WorkspaceHeader projectName="Loading workspace..." />
        <WorkspaceSkeleton />
        <WorkspaceFooter />
      </div>
    );
  }

  if (error && (error.status === 404 || error.status === 403)) {
    const isForbidden = error.status === 403;
    return (
      <div className="flex min-h-screen flex-col bg-[var(--dn-bg-canvas)] text-[var(--dn-text-primary)]">
        <WorkspaceHeader projectName={isForbidden ? 'Access Forbidden' : 'Project Not Found'} />
        <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
          <div className="mx-auto max-w-sm rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-7 shadow-[var(--dn-shadow-xs)]">
            <h2 className="text-lg font-semibold text-[var(--dn-text-primary)]">
              {isForbidden ? 'Access Forbidden' : 'Project Not Found'}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[var(--dn-text-secondary)]">
              {isForbidden
                ? 'You do not have permission to view this project workspace.'
                : 'The project workspace you are trying to access does not exist or was deleted.'}
            </p>
            <button
              type="button"
              onClick={() => navigate('/projects')}
              className="mt-6 rounded-[var(--dn-radius-md)] bg-[var(--dn-brand-primary-btn)] px-5 py-2 text-xs font-semibold text-[var(--dn-brand-primary-fg)] transition-colors hover:bg-[var(--dn-brand-primary-hover)]"
            >
              Back to Projects
            </button>
          </div>
        </div>
        <WorkspaceFooter />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen flex-col bg-[var(--dn-bg-canvas)] text-[var(--dn-text-primary)]">
        <WorkspaceHeader projectName="Workspace Error" />
        <div className="flex flex-1 items-center justify-center p-8">
          <div className="w-full max-w-md">
            <ErrorState
              message={error.message || 'Could not load project workspace.'}
              onRetry={fetchWorkspaceData}
            />
          </div>
        </div>
        <WorkspaceFooter />
      </div>
    );
  }

  if (!project) return null;

  const currentUserId = String(currentUser?._id || currentUser?.id || '');
  const primaryOwnerId = project.owner
    ? String(project.owner._id || project.owner)
    : '';
  const currentMembership = teamMembers.find((member) => {
    const memberUserId = member.user?._id ? String(member.user._id) : member.user ? String(member.user) : '';
    return currentUserId && memberUserId === currentUserId;
  });

  const currentRole =
    primaryOwnerId && currentUserId && primaryOwnerId === currentUserId
      ? 'Owner'
      : currentMembership?.role || 'Viewer';
  const canEdit = currentRole === 'Owner' || currentRole === 'Editor';
  const canManageMembers = currentRole === 'Owner';

  const initials = project.name
    ? project.name
        .split(' ')
        .map((w) => w[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'DP';

  const totalTasks = resolvedTasks.length;
  const completedTasks = resolvedTasks.filter((t) => {
    const s = (t.status || '').toLowerCase();
    return s === 'completed' || s === 'done';
  }).length;

  let daysLeft = 'No Deadline';
  let daysColor = 'text-[var(--dn-text-muted)]';
  if (project.deadline) {
    const diffDays = Math.ceil((new Date(project.deadline) - new Date()) / (1000 * 60 * 60 * 24));
    daysLeft = diffDays > 0 ? `${diffDays}d left` : diffDays === 0 ? 'Due today' : 'Overdue';
    daysColor =
      diffDays < 0
        ? 'text-[var(--dn-status-danger)]'
        : diffDays <= 5
        ? 'text-[var(--dn-status-warning)]'
        : 'text-[var(--dn-text-primary)]';
  }

  const telemetryStats = [
    {
      id: 'status',
      label: 'Status',
      value: project.status || 'Todo',
      valueColor: 'text-[var(--dn-brand-primary-text)]',
    },
    {
      id: 'progress',
      label: 'Progress',
      value: totalTasks > 0 ? `${Math.round((completedTasks / totalTasks) * 100)}%` : 'No tasks',
    },
    {
      id: 'tasks',
      label: 'Tasks',
      value: totalTasks > 0 ? `${completedTasks}/${totalTasks}` : '0 tasks',
    },
    {
      id: 'days',
      label: 'Timeline',
      value: daysLeft,
      valueColor: daysColor,
    },
    {
      id: 'priority',
      label: 'Priority',
      value: project.priority || 'Medium',
    },
    {
      id: 'updated',
      label: 'Updated',
      value: project.updatedAt
        ? new Date(project.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
        : 'Recent',
    },
  ];

  const deadlines = [];
  if (project.deadline) {
    deadlines.push({
      id: 'target-deadline',
      title: 'Target Deadline',
      dueDate: new Date(project.deadline).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      isPrimary: true,
    });
  }
  if (project.startDate) {
    deadlines.push({
      id: 'kickoff-start',
      title: 'Kickoff / Start Date',
      dueDate: new Date(project.startDate).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      isPrimary: false,
    });
  }

  const activities = [];
  if (project.latestCommitDate) {
    activities.push({
      id: 'latest-commit',
      icon: GitCommit,
      title: 'Latest GitHub commit',
      highlight: project.latestCommitMessage || project.latestCommitSha?.slice(0, 7) || null,
      isCode: !project.latestCommitMessage && Boolean(project.latestCommitSha),
      time: new Date(project.latestCommitDate).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    });
  }
  if (project.updatedAt && project.updatedAt !== project.createdAt) {
    activities.push({
      id: 'profile-updated',
      icon: Rocket,
      title: 'Workspace updated',
      highlight: 'Project configuration saved.',
      time: new Date(project.updatedAt).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    });
  }
  if (project.createdAt) {
    activities.push({
      id: 'project-init',
      icon: CheckCircle2,
      title: 'Workspace initialized',
      highlight: `"${project.name}" created.`,
      time: new Date(project.createdAt).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    });
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col bg-[var(--dn-bg-canvas)] text-[var(--dn-text-primary)]">
        <WorkspaceHeader
          projectName={project.name}
          activeTab={activeTab}
          onTabChange={handleTabChange}
          onNavigateRoute={handleRouteLeave}
          onOpenMembers={() => setIsMembersModalOpen(true)}
        />

        <div className="flex-1">
          {/* Identity & Telemetry Band */}
          <div className="border-b border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)]">
            <ProjectHeader
              initials={initials}
              name={project.name}
              status={project.status || 'Todo'}
              description={project.description}
              category={project.category}
              priority={project.priority}
              visibility={project.visibility}
              themeColor={project.themeColor}
              techStack={project.techStack || []}
              githubUrl={project.githubUrl}
              deploymentUrl={project.deploymentUrl}
              members={teamMembers}
              isFavorite={Boolean(project.isFavorite)}
              isPinned={Boolean(project.isPinned)}
              onFavoriteToggle={handleFavoriteToggle}
              onPinToggle={handlePinToggle}
              onOpenMembers={() => setIsMembersModalOpen(true)}
              onOpenEditProject={() => setIsEditProjectModalOpen(true)}
              onOpenDeleteProject={() => setIsDeleteProjectModalOpen(true)}
              canEdit={canEdit}
              canManageMembers={canManageMembers}
            />
            <ProjectStats stats={telemetryStats} />
            <WorkspaceTabs
              activeTab={activeTab}
              onTabChange={handleTabChange}
              tasksCount={totalTasks}
              notesHasPending={pendingNotesInfo.hasPendingChanges}
            />
          </div>

          {/* Persistent Tab Panels — keeps editor/filter/fetch state across switches */}
          <main className="min-w-0">
            <div
              id="workspace-panel-overview"
              role="tabpanel"
              aria-labelledby="workspace-tab-overview"
              hidden={activeTab !== 'overview'}
              className={activeTab === 'overview' ? 'block' : 'hidden'}
            >
              <motion.div
                variants={dashboardContainerVariants}
                initial="hidden"
                animate="visible"
                className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8"
              >
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  {/* Asymmetric Primary Column (8/12) */}
                  <motion.div variants={dashboardSectionVariants} className="flex flex-col gap-6 lg:col-span-8">
                    <ProjectSummary project={project} />

                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                      <CompletionCard
                        tasks={resolvedTasks}
                        onOpenTasksTab={() => handleTabChange('tasks')}
                      />
                      <UpcomingDeadlines deadlines={deadlines} />
                    </div>

                    <RecentActivity activities={activities} />
                  </motion.div>

                  {/* Decision & Insights Rail (4/12) */}
                  <motion.aside variants={dashboardSectionVariants} className="flex flex-col gap-6 lg:col-span-4">
                    <GithubStatsCard
                      stats={project.githubStats}
                      release={project.githubRelease}
                      githubUrl={project.githubUrl}
                    />
                    <GithubTimelineCard project={project} />
                    <TeamMembersCard
                      projectId={projectId}
                      members={teamMembers}
                      primaryOwnerId={primaryOwnerId}
                      isProjectOwner={canManageMembers}
                      onInvite={handleInviteMember}
                      onRemove={handleRemoveMember}
                      onRoleChange={handleRoleChange}
                      onOpenModal={() => setIsMembersModalOpen(true)}
                    />
                    <TimelineAlertsCard
                      startDate={project.startDate}
                      deadline={project.deadline}
                      estimatedDuration={project.estimatedDuration}
                      reminderToggle={project.reminderToggle}
                      reminderDaysBefore={project.reminderDaysBefore}
                      priority={project.priority}
                    />
                    <ConnectedResourcesCard
                      githubUrl={project.githubUrl}
                      deploymentUrl={project.deploymentUrl}
                      figmaUrl={project.figmaUrl}
                      apiDocUrl={project.apiDocUrl}
                      postmanUrl={project.postmanUrl}
                    />
                    <TechnologyStackCard stack={project.techStack || []} />
                  </motion.aside>
                </div>
              </motion.div>
            </div>

            {visitedTabs.has('tasks') && (
              <div
                id="workspace-panel-tasks"
                role="tabpanel"
                aria-labelledby="workspace-tab-tasks"
                hidden={activeTab !== 'tasks'}
                className={activeTab === 'tasks' ? 'block' : 'hidden'}
              >
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: activeTab === 'tasks' ? 1 : 0, y: activeTab === 'tasks' ? 0 : 6 }}
                  transition={{ duration: 0.18, ease: DN_EASE }}
                >
                  <TasksTab
                    project={project}
                    initialTasks={projectTasks}
                    onTasksChange={setProjectTasks}
                    canEdit={canEdit}
                    deepLinkTaskId={deepLinkTaskId}
                    onClearDeepLinkTask={handleClearDeepLinkTask}
                  />
                </motion.div>
              </div>
            )}

            {visitedTabs.has('notes') && (
              <div
                id="workspace-panel-notes"
                role="tabpanel"
                aria-labelledby="workspace-tab-notes"
                hidden={activeTab !== 'notes'}
                className={activeTab === 'notes' ? 'block' : 'hidden'}
              >
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: activeTab === 'notes' ? 1 : 0, y: activeTab === 'notes' ? 0 : 6 }}
                  transition={{ duration: 0.18, ease: DN_EASE }}
                >
                  <NotesTab
                    ref={notesRef}
                    project={project}
                    canEdit={canEdit}
                    onPendingStateChange={setPendingNotesInfo}
                  />
                </motion.div>
              </div>
            )}

            {visitedTabs.has('readme') && (
              <div
                id="workspace-panel-readme"
                role="tabpanel"
                aria-labelledby="workspace-tab-readme"
                hidden={activeTab !== 'readme'}
                className={activeTab === 'readme' ? 'block' : 'hidden'}
              >
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: activeTab === 'readme' ? 1 : 0, y: activeTab === 'readme' ? 0 : 6 }}
                  transition={{ duration: 0.18, ease: DN_EASE }}
                >
                  <ReadmeTab project={project} />
                </motion.div>
              </div>
            )}

            {visitedTabs.has('environment') && (
              <div
                id="workspace-panel-environment"
                role="tabpanel"
                aria-labelledby="workspace-tab-environment"
                hidden={activeTab !== 'environment'}
                className={activeTab === 'environment' ? 'block' : 'hidden'}
              >
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: activeTab === 'environment' ? 1 : 0, y: activeTab === 'environment' ? 0 : 6 }}
                  transition={{ duration: 0.18, ease: DN_EASE }}
                >
                  <EnvironmentTab
                    project={project}
                    isOwner={canManageMembers}
                    canEdit={canEdit}
                  />
                </motion.div>
              </div>
            )}

            {visitedTabs.has('apis') && (
              <div
                id="workspace-panel-apis"
                role="tabpanel"
                aria-labelledby="workspace-tab-apis"
                hidden={activeTab !== 'apis'}
                className={activeTab === 'apis' ? 'block' : 'hidden'}
              >
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: activeTab === 'apis' ? 1 : 0, y: activeTab === 'apis' ? 0 : 6 }}
                  transition={{ duration: 0.18, ease: DN_EASE }}
                >
                  <APIPage />
                </motion.div>
              </div>
            )}

            {comingSoonTab && (
              <div
                id={`workspace-panel-${activeTab}`}
                role="tabpanel"
                aria-labelledby={`workspace-tab-${activeTab}`}
              >
                <ComingSoonTab
                  title={comingSoonTab.title}
                  description={comingSoonTab.description}
                  features={comingSoonTab.features}
                  icon={comingSoonTab.icon}
                  onBackToOverview={() => handleTabChange('overview')}
                />
              </div>
            )}
          </main>
        </div>

        <WorkspaceFooter />

        <MembersModal
          isOpen={isMembersModalOpen}
          onClose={() => setIsMembersModalOpen(false)}
          projectId={projectId}
          canManageMembers={canManageMembers}
        />

        <EditProjectModal
          isOpen={isEditProjectModalOpen}
          onClose={() => setIsEditProjectModalOpen(false)}
          project={project}
          onSave={handleEditProject}
        />

        <DeleteProjectModal
          isOpen={isDeleteProjectModalOpen}
          projectName={project.name}
          onClose={() => setIsDeleteProjectModalOpen(false)}
          onConfirm={handleDeleteProject}
        />

        <UnsavedNotesGuardModal
          isOpen={Boolean(pendingLeaveAction)}
          pendingNotes={pendingNotesInfo.pendingNotes}
          savedInFlightNotes={savedInFlightNotes}
          savingInFlightNotes={savingInFlightNotes}
          destinationLabel={pendingLeaveAction?.label || 'leave Notes'}
          isRetrying={isRetryingSave}
          onRetry={handleGuardRetry}
          onDiscard={handleGuardDiscard}
          onContinue={handleGuardContinue}
          onStay={handleGuardStay}
        />
      </div>
    </MotionConfig>
  );
}
