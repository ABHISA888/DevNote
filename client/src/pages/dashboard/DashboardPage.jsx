import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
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

export default function DashboardPage() {
  const navigate = useNavigate();
  const outletContext = useOutletContext() || {};
  const searchQuery = outletContext.searchQuery || '';

  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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
          setProjects(result.data || []);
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
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const activeProjectCount = projects.filter(
    (p) => p.status === 'In Progress' || p.status === 'active' || p.status === 'ACTIVE'
  ).length;
  const openTaskCount = tasks.filter((t) => t.status !== 'Completed').length;

  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8">
      <WelcomeSection
        projectCount={projects.length}
        activeProjectCount={activeProjectCount}
        openTaskCount={openTaskCount}
        onNewProject={() => setIsProjectWizardOpen(true)}
        onImportGithub={() => setIsProjectWizardOpen(true)}
      />

      {loading ? (
        <Loader />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchDashboardData} />
      ) : (
        <>
          <StatsStrip projects={projects} tasks={tasks} />

          {/* Asymmetric 12-column Command Center Layout */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Primary Work Area (8 cols on desktop) */}
            <div className="flex flex-col gap-6 lg:col-span-8">
              <ContinueWorking
                projects={projects}
                tasks={tasks}
                onNewProject={() => setIsProjectWizardOpen(true)}
                onImportGithub={() => setIsProjectWizardOpen(true)}
              />

              <ProjectBrowser
                projects={projects}
                tasks={tasks}
                globalSearchQuery={searchQuery}
                onNewProject={() => setIsProjectWizardOpen(true)}
              />
            </div>

            {/* Secondary Decision & Command Rail (4 cols on desktop) */}
            <aside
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
            </aside>
          </div>
        </>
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
  );
}
