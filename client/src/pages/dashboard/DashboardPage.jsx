import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { motion, MotionConfig } from 'motion/react';
import toast from 'react-hot-toast';
import WelcomeSection from '../../components/dashboard/WelcomeSection';
import StatsStrip from '../../components/dashboard/StatsStrip';
import ContinueWorking from '../../components/dashboard/ContinueWorking';
import ProjectBrowser from '../../components/dashboard/ProjectBrowser';
import CommandCenterPanel from '../../components/dashboard/CommandCenterPanel';
import FocusRailPanel from '../../components/dashboard/FocusRailPanel';
import Loader from '../../components/common/Loader';
import ErrorState from '../../components/common/ErrorState';
import CreateProjectWizard from '../../components/projects/wizard/CreateProjectWizard';
import CreateTaskModal from '../../components/tasks/CreateTaskModal';
import { projectService } from '../../services/api/projectService';
import { taskService } from '../../services/api/taskService';
import {
  dashboardContainerVariants,
  dashboardSectionVariants,
} from '../../components/motion';

export default function DashboardPage() {
  const navigate = useNavigate();
  const outletContext = useOutletContext() || {};
  const { syncShellProjects, registerDashboardShell } = outletContext;

  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [hasAnimatedEntry, setHasAnimatedEntry] = useState(false);

  const [isProjectWizardOpen, setIsProjectWizardOpen] = useState(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      const [projectsRes, tasksRes] = await Promise.allSettled([
        projectService.getProjects(),
        taskService.getTasks(),
      ]);

      if (projectsRes.status === 'fulfilled') {
        const result = projectsRes.value;
        if (result?.success) {
          const list = result.data || [];
          setProjects(list);
          syncShellProjects?.(list);
          setError(null);
        } else {
          setError(result?.message || 'Failed to fetch dashboard data.');
        }
      } else {
        const err = projectsRes.reason;
        console.error('Error fetching dashboard projects:', err);
        setError(err?.response?.data?.message || 'Could not load workspace data from server.');
      }

      if (tasksRes.status === 'fulfilled') {
        const tResult = tasksRes.value;
        setTasks(tResult?.data || tResult?.tasks || []);
      } else {
        setTasks([]);
      }
    } finally {
      setLoading(false);
    }
  }, [syncShellProjects]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  useEffect(() => {
    registerDashboardShell?.({
      openNewProject: () => setIsProjectWizardOpen(true),
      openImportGithub: () => setIsProjectWizardOpen(true),
      openCreateTask: () => setIsTaskModalOpen(true),
    });
  }, [registerDashboardShell]);

  useEffect(() => {
    if (!loading && !error && !hasAnimatedEntry) {
      setHasAnimatedEntry(true);
    }
  }, [loading, error, hasAnimatedEntry]);

  const handleTogglePin = useCallback(
    async (projectId) => {
      const snapshot = projects;
      const optimistic = projects.map((p) =>
        (p._id || p.id) === projectId ? { ...p, isPinned: !p.isPinned } : p
      );
      setProjects(optimistic);
      syncShellProjects?.(optimistic);

      try {
        const res = await projectService.pinProject(projectId);
        if (res?.success && res.data) {
          const updated = optimistic.map((p) =>
            (p._id || p.id) === projectId ? res.data : p
          );
          setProjects(updated);
          syncShellProjects?.(updated);
          toast.success(res.message || 'Pin status updated');
        } else {
          setProjects(snapshot);
          syncShellProjects?.(snapshot);
          toast.error(res?.message || 'Failed to update pin status');
        }
      } catch (err) {
        setProjects(snapshot);
        syncShellProjects?.(snapshot);
        toast.error(err.response?.data?.message || 'Failed to update pin status');
      }
    },
    [projects, syncShellProjects]
  );

  const handleToggleFavorite = useCallback(
    async (projectId) => {
      const snapshot = projects;
      const optimistic = projects.map((p) =>
        (p._id || p.id) === projectId ? { ...p, isFavorite: !p.isFavorite } : p
      );
      setProjects(optimistic);
      syncShellProjects?.(optimistic);

      try {
        const res = await projectService.favoriteProject(projectId);
        if (res?.success && res.data) {
          const updated = optimistic.map((p) =>
            (p._id || p.id) === projectId ? res.data : p
          );
          setProjects(updated);
          syncShellProjects?.(updated);
          toast.success(res.message || 'Favorite status updated');
        } else {
          setProjects(snapshot);
          syncShellProjects?.(snapshot);
          toast.error(res?.message || 'Failed to update favorite status');
        }
      } catch (err) {
        setProjects(snapshot);
        syncShellProjects?.(snapshot);
        toast.error(err.response?.data?.message || 'Failed to update favorite status');
      }
    },
    [projects, syncShellProjects]
  );

  const activeProjectCount = projects.filter(
    (p) => p.status === 'In Progress' || p.status === 'active' || p.status === 'ACTIVE'
  ).length;
  const openTaskCount = tasks.filter((t) => t.status !== 'Completed').length;

  return (
    <MotionConfig reducedMotion="user">
      <div className="mx-auto w-full max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8">
        <WelcomeSection
          projectCount={projects.length}
          activeProjectCount={activeProjectCount}
          openTaskCount={openTaskCount}
          onNewProject={() => setIsProjectWizardOpen(true)}
          onImportGithub={() => setIsProjectWizardOpen(true)}
          animateActions={!hasAnimatedEntry}
        />

        {loading ? (
          <Loader />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchDashboardData} />
        ) : (
          <motion.div
            variants={dashboardContainerVariants}
            initial={hasAnimatedEntry ? false : 'hidden'}
            animate="visible"
          >
            <motion.div variants={dashboardSectionVariants}>
              <StatsStrip projects={projects} tasks={tasks} />
            </motion.div>

            {/* Asymmetric 12-column Command Center Layout */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Primary Work Area (8 cols on desktop) */}
              <div className="flex flex-col gap-6 lg:col-span-8">
                <motion.div variants={dashboardSectionVariants}>
                  <ContinueWorking
                    projects={projects}
                    tasks={tasks}
                    onNewProject={() => setIsProjectWizardOpen(true)}
                    onImportGithub={() => setIsProjectWizardOpen(true)}
                  />
                </motion.div>

                <motion.div variants={dashboardSectionVariants}>
                  <ProjectBrowser
                    projects={projects}
                    tasks={tasks}
                    onNewProject={() => setIsProjectWizardOpen(true)}
                    onTogglePin={handleTogglePin}
                    onToggleFavorite={handleToggleFavorite}
                  />
                </motion.div>
              </div>

              {/* Secondary Decision & Command Rail (4 cols on desktop) */}
              <motion.aside
                variants={dashboardSectionVariants}
                aria-label="Workspace actions and priorities"
                className="flex flex-col gap-5 lg:col-span-4"
              >
                <CommandCenterPanel
                  onNewProject={() => setIsProjectWizardOpen(true)}
                  onImportGithub={() => setIsProjectWizardOpen(true)}
                  onAddTask={() => setIsTaskModalOpen(true)}
                  onCreateNote={() => navigate('/notes')}
                />

                <FocusRailPanel projects={projects} tasks={tasks} />
              </motion.aside>
            </div>
          </motion.div>
        )}

        <CreateProjectWizard
          isOpen={isProjectWizardOpen}
          onClose={() => setIsProjectWizardOpen(false)}
          onProjectCreated={() => {
            fetchDashboardData();
            setIsProjectWizardOpen(false);
          }}
        />

        <CreateTaskModal
          isOpen={isTaskModalOpen}
          onClose={() => setIsTaskModalOpen(false)}
          onTaskSaved={() => {
            fetchDashboardData();
          }}
        />
      </div>
    </MotionConfig>
  );
}
