import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion, MotionConfig } from 'motion/react';
import toast from 'react-hot-toast';
import ProjectsHeader from '../../components/projects/ProjectsHeader';
import ContinueWorkingProject from '../../components/projects/ContinueWorkingProject';
import ProjectsToolbar from '../../components/projects/ProjectsToolbar';
import ProjectGrid from '../../components/projects/ProjectGrid';
import CreateProjectWizard from '../../components/projects/wizard/CreateProjectWizard';
import DeleteConfirmModal from '../../components/projects/DeleteConfirmModal';
import ErrorState from '../../components/common/ErrorState';
import { useAuth } from '../../context/AuthContext';
import { projectService } from '../../services/api/projectService';
import { taskService } from '../../services/api/taskService';
import { dashboardContainerVariants, dashboardSectionVariants } from '../../components/motion';

function ProjectsStudioSkeleton() {
  return (
    <div aria-label="Loading projects" role="status" className="space-y-6">
      <div className="h-36 w-full animate-pulse rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)]" />
      <div className="h-24 w-full animate-pulse rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)]" />
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {[1, 2, 3].map((slot) => (
          <div
            key={slot}
            className="h-56 animate-pulse rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)]"
          />
        ))}
      </div>
    </div>
  );
}

export default function ProjectsPage() {
  const { user } = useAuth();

  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [wizardInitialSource, setWizardInitialSource] = useState('manual');
  const [isEditWizardOpen, setIsEditWizardOpen] = useState(false);
  const [projectToEdit, setProjectToEdit] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState(null);

  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [hasEnteredOnce, setHasEnteredOnce] = useState(false);

  // Explorer state
  const [collectionTab, setCollectionTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [techStackFilter, setTechStackFilter] = useState('All');
  const [sortOrder, setSortOrder] = useState('Updated');
  const [viewMode, setViewMode] = useState('grid');

  const fetchStudioData = useCallback(async () => {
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
          setError(result?.message || 'Failed to fetch projects.');
        }
      } else {
        const err = projectsRes.reason;
        console.error('Error fetching projects:', err);
        setError(
          err?.response?.data?.message ||
            'Could not connect to the server. Please verify your connection.'
        );
      }

      if (tasksRes.status === 'fulfilled') {
        const tRes = tasksRes.value;
        setTasks(tRes?.data || tRes?.tasks || []);
      } else {
        setTasks([]);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStudioData();
  }, [fetchStudioData]);

  useEffect(() => {
    if (!loading && !error && !hasEnteredOnce) {
      setHasEnteredOnce(true);
    }
  }, [loading, error, hasEnteredOnce]);

  // Real task completion stats mapped by project ID (never fabricated)
  const tasksByProjectId = useMemo(() => {
    const map = {};
    tasks.forEach((t) => {
      const pid = typeof t.project === 'object' ? t.project?._id || t.project?.id : t.project;
      if (!pid) return;
      if (!map[pid]) map[pid] = { total: 0, completed: 0 };
      map[pid].total += 1;
      if (t.status === 'Completed') map[pid].completed += 1;
    });
    return map;
  }, [tasks]);

  const openWizardWithSource = (source = 'manual') => {
    setWizardInitialSource(source);
    setIsWizardOpen(true);
  };

  const handleProjectCreated = (newProject) => {
    setProjects((prev) => [newProject, ...prev]);
  };

  const handleEditClick = (project) => {
    setProjectToEdit(project);
    setIsEditWizardOpen(true);
  };

  const handleProjectUpdated = (updatedProject) => {
    setProjects((prev) =>
      prev.map((p) => (p._id === updatedProject._id ? updatedProject : p))
    );
  };

  const handleDeleteClick = (project) => {
    setProjectToDelete(project);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!projectToDelete) return;
    try {
      const res = await projectService.deleteProject(projectToDelete._id);
      if (res.success) {
        toast.success('Project deleted successfully');
        setProjects((prev) => prev.filter((p) => p._id !== projectToDelete._id));
      } else {
        toast.error(res.message || 'Failed to delete project');
      }
    } catch (err) {
      console.error('Error deleting project:', err);
      toast.error(err.response?.data?.message || 'Failed to delete project');
    } finally {
      setIsDeleteModalOpen(false);
      setProjectToDelete(null);
    }
  };

  const handlePinToggle = async (projectId) => {
    const snapshot = [...projects];
    setProjects((prev) =>
      prev.map((p) => (p._id === projectId ? { ...p, isPinned: !p.isPinned } : p))
    );

    try {
      const res = await projectService.pinProject(projectId);
      if (res.success) {
        setProjects((prev) => prev.map((p) => (p._id === projectId ? res.data : p)));
        toast.success(res.message || 'Pin status updated');
      } else {
        toast.error(res.message || 'Failed to update pin status');
        setProjects(snapshot);
      }
    } catch (err) {
      console.error('Error toggling pin status:', err);
      toast.error(err.response?.data?.message || 'Failed to update pin status');
      setProjects(snapshot);
    }
  };

  const handleFavoriteToggle = async (projectId) => {
    const snapshot = [...projects];
    setProjects((prev) =>
      prev.map((p) => (p._id === projectId ? { ...p, isFavorite: !p.isFavorite } : p))
    );

    try {
      const res = await projectService.favoriteProject(projectId);
      if (res.success) {
        setProjects((prev) => prev.map((p) => (p._id === projectId ? res.data : p)));
        toast.success(res.message || 'Favorite status updated');
      } else {
        toast.error(res.message || 'Failed to update favorite status');
        setProjects(snapshot);
      }
    } catch (err) {
      console.error('Error toggling favorite status:', err);
      toast.error(err.response?.data?.message || 'Failed to update favorite status');
      setProjects(snapshot);
    }
  };

  const availableTechStacks = useMemo(
    () => [...new Set(projects.flatMap((p) => p.techStack || []))].filter(Boolean).sort(),
    [projects]
  );

  const counts = useMemo(
    () => ({
      all: projects.length,
      pinned: projects.filter((p) => p.isPinned).length,
      favorites: projects.filter((p) => p.isFavorite).length,
      completed: projects.filter((p) => p.status === 'Completed').length,
      active: projects.filter(
        (p) => p.status === 'In Progress' || p.status === 'In Review' || p.status === 'ACTIVE'
      ).length,
    }),
    [projects]
  );

  const displayProjects = useMemo(() => {
    const filtered = projects.filter((p) => {
      if (collectionTab === 'pinned' && !p.isPinned) return false;
      if (collectionTab === 'favorites' && !p.isFavorite) return false;
      if (collectionTab === 'completed' && p.status !== 'Completed') return false;

      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const stackStr = Array.isArray(p.techStack) ? p.techStack.join(' ').toLowerCase() : '';
        const match =
          p.name?.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q) ||
          stackStr.includes(q);
        if (!match) return false;
      }

      if (statusFilter !== 'All' && p.status !== statusFilter) return false;
      if (priorityFilter !== 'All' && p.priority !== priorityFilter) return false;
      if (techStackFilter !== 'All' && !(p.techStack || []).includes(techStackFilter)) {
        return false;
      }
      return true;
    });

    const sorted = filtered.sort((a, b) => {
      if (sortOrder === 'Newest') {
        return new Date(b.createdAt) - new Date(a.createdAt);
      }
      if (sortOrder === 'Oldest') {
        return new Date(a.createdAt) - new Date(b.createdAt);
      }
      if (sortOrder === 'Alphabetical') {
        return (a.name || '').localeCompare(b.name || '');
      }
      return new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt);
    });

    // Keep pinned projects prioritized unless explicitly sorting alphabetically
    if (sortOrder !== 'Alphabetical') {
      return [...sorted].sort((a, b) => {
        if (a.isPinned && !b.isPinned) return -1;
        if (!a.isPinned && b.isPinned) return 1;
        return 0;
      });
    }
    return sorted;
  }, [
    projects,
    collectionTab,
    searchQuery,
    statusFilter,
    priorityFilter,
    techStackFilter,
    sortOrder,
  ]);

  const handleResetFilters = () => {
    setCollectionTab('all');
    setSearchQuery('');
    setStatusFilter('All');
    setPriorityFilter('All');
    setTechStackFilter('All');
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="mx-auto w-full max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8">
        <ProjectsHeader
          totalCount={projects.length}
          activeCount={counts.active}
          pinnedCount={counts.pinned}
          onNewProjectClick={() => openWizardWithSource('manual')}
          onImportGithubClick={() => openWizardWithSource('github')}
        />

        {loading ? (
          <ProjectsStudioSkeleton />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchStudioData} />
        ) : (
          <motion.div
            variants={dashboardContainerVariants}
            initial={hasEnteredOnce ? false : 'hidden'}
            animate="visible"
          >
            {projects.length > 0 && (
              <motion.div variants={dashboardSectionVariants}>
                <ContinueWorkingProject
                  projects={projects}
                  tasksByProjectId={tasksByProjectId}
                />
              </motion.div>
            )}

            <motion.div variants={dashboardSectionVariants}>
              <ProjectsToolbar
                collectionTab={collectionTab}
                onCollectionTabChange={setCollectionTab}
                counts={counts}
                searchQuery={searchQuery}
                onSearchQueryChange={setSearchQuery}
                statusFilter={statusFilter}
                onStatusFilterChange={setStatusFilter}
                priorityFilter={priorityFilter}
                onPriorityFilterChange={setPriorityFilter}
                techStackFilter={techStackFilter}
                onTechStackFilterChange={setTechStackFilter}
                sortOrder={sortOrder}
                onSortOrderChange={setSortOrder}
                availableTechStacks={availableTechStacks}
                viewMode={viewMode}
                onViewModeChange={setViewMode}
                onResetFilters={handleResetFilters}
              />
            </motion.div>

            <motion.div variants={dashboardSectionVariants}>
              <ProjectGrid
                projects={displayProjects}
                totalProjectsCount={projects.length}
                viewMode={viewMode}
                tasksByProjectId={tasksByProjectId}
                currentUser={user}
                onEdit={handleEditClick}
                onDelete={handleDeleteClick}
                onPinToggle={handlePinToggle}
                onFavoriteToggle={handleFavoriteToggle}
                onCreateProject={() => openWizardWithSource('manual')}
                onResetFilters={handleResetFilters}
              />
            </motion.div>
          </motion.div>
        )}

        <CreateProjectWizard
          isOpen={isWizardOpen}
          initialSource={wizardInitialSource}
          onClose={() => setIsWizardOpen(false)}
          onProjectCreated={handleProjectCreated}
        />

        <CreateProjectWizard
          isOpen={isEditWizardOpen}
          onClose={() => {
            setIsEditWizardOpen(false);
            setProjectToEdit(null);
          }}
          mode="edit"
          initialData={projectToEdit}
          onProjectUpdated={handleProjectUpdated}
        />

        <DeleteConfirmModal
          isOpen={isDeleteModalOpen}
          projectTitle={projectToDelete?.name || ''}
          onCancel={() => {
            setIsDeleteModalOpen(false);
            setProjectToDelete(null);
          }}
          onConfirm={handleConfirmDelete}
        />
      </div>
    </MotionConfig>
  );
}
