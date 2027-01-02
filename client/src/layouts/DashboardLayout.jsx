import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import Sidebar from '../components/dashboard/Sidebar';
import TopNavbar from '../components/dashboard/TopNavbar';
import DashboardFooter from '../components/dashboard/DashboardFooter';
import CommandPalette from '../components/dashboard/CommandPalette';
import CreateProjectWizard from '../components/projects/wizard/CreateProjectWizard';
import CreateTaskModal from '../components/tasks/CreateTaskModal';
import { modalBackdropVariants, PageTransition } from '../components/motion';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/useNotifications';
import { projectService } from '../services/api/projectService';

const WelcomeOnboarding = lazy(() => import('../components/onboarding/WelcomeOnboarding'));
const ONBOARDING_STORAGE_PREFIX = 'devnote.onboarding.v2';

/**
 * DashboardLayout — Persistent Midnight Studio application shell.
 * Keeps Sidebar & TopNavbar mounted across routes, manages Ctrl+K/Cmd+K
 * Command Palette, and coordinates non-duplicate project data with DashboardPage.
 */
export default function DashboardLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { refreshUnreadCount } = useNotifications();
  const mainRef = useRef(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [hasLoadedOnboarding, setHasLoadedOnboarding] = useState(false);

  // Shared authorized project cache populated either by DashboardPage or lazy palette open
  const [shellProjects, setShellProjects] = useState([]);
  const [hasShellProjects, setHasShellProjects] = useState(false);
  const dashboardHandlersRef = useRef(null);

  // Shell-level fallback modals when Command Palette triggers creation off-dashboard
  const [isShellWizardOpen, setIsShellWizardOpen] = useState(false);
  const [isShellTaskOpen, setIsShellTaskOpen] = useState(false);

  // Shared navigation guard registered by active views (e.g., MyNotesPage)
  const navigationGuardRef = useRef(null);

  const registerNavigationGuard = useCallback((guardFn) => {
    navigationGuardRef.current = guardFn || null;
    return () => {
      if (guardFn && navigationGuardRef.current === guardFn) {
        navigationGuardRef.current = null;
      }
    };
  }, []);

  const requestShellNavigation = useCallback(
    (targetOrAction, label = 'another page') => {
      const run =
        typeof targetOrAction === 'function'
          ? targetOrAction
          : () => {
              if (targetOrAction && targetOrAction !== location.pathname) {
                navigate(targetOrAction);
              }
            };

      if (typeof targetOrAction === 'string' && targetOrAction === location.pathname) {
        return;
      }

      if (navigationGuardRef.current) {
        navigationGuardRef.current({ run, label });
        return;
      }

      void run();
    },
    [location.pathname, navigate]
  );

  const registerDashboardShell = useCallback((handlers) => {
    dashboardHandlersRef.current = handlers;
  }, []);

  const syncShellProjects = useCallback((list) => {
    setShellProjects(Array.isArray(list) ? list : []);
    setHasShellProjects(true);
  }, []);

  // Refresh unread count when entering DashboardLayout (e.g., returning from /project/:id)
  useEffect(() => {
    void refreshUnreadCount();
  }, [refreshUnreadCount]);

  // Reset mobile drawer, scroll container, and clear dashboard handlers off /dashboard
  useEffect(() => {
    setIsMobileMenuOpen(false);
    if (mainRef.current) {
      mainRef.current.scrollTop = 0;
    }
    if (location.pathname !== '/dashboard') {
      dashboardHandlersRef.current = null;
    }
  }, [location.pathname]);

  // Trigger first-run WelcomeOnboarding strictly on /dashboard (once per user, or ?welcome=1)
  useEffect(() => {
    if (!user || location.pathname !== '/dashboard') {
      setIsOnboardingOpen(false);
      return;
    }

    const params = new URLSearchParams(location.search);
    if (params.get('welcome') === '1') {
      setIsOnboardingOpen(true);
      setHasLoadedOnboarding(true);
      return;
    }

    const userId = user._id || user.id || 'guest';
    try {
      const seen = localStorage.getItem(`${ONBOARDING_STORAGE_PREFIX}.${userId}`);
      if (!seen) {
        setIsOnboardingOpen(true);
        setHasLoadedOnboarding(true);
      }
    } catch {
      // Ignore restricted storage environments
    }
  }, [user, location.pathname, location.search]);

  const dismissOnboarding = useCallback(
    (status = 'completed') => {
      const userId = user?._id || user?.id || 'guest';
      try {
        localStorage.setItem(`${ONBOARDING_STORAGE_PREFIX}.${userId}`, status);
      } catch {
        // Ignore restricted storage environments
      }
      setIsOnboardingOpen(false);
      if (new URLSearchParams(location.search).get('welcome') === '1') {
        navigate('/dashboard', { replace: true });
      }
    },
    [user, location.search, navigate]
  );

  // Lazy load authorized projects ONLY when opening palette on a non-dashboard route
  const openPalette = useCallback(async () => {
    setIsPaletteOpen(true);
    if (!hasShellProjects && !dashboardHandlersRef.current) {
      try {
        const res = await projectService.getProjects();
        if (res?.success) {
          setShellProjects(res.data || []);
          setHasShellProjects(true);
        }
      } catch {
        // Keep navigation & creation actions available if projects fail to fetch
      }
    }
  }, [hasShellProjects]);

  useEffect(() => {
    const handleGlobalKeyDown = (e) => {
      if (isOnboardingOpen) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isPaletteOpen) {
          setIsPaletteOpen(false);
        } else {
          openPalette();
        }
        return;
      }

      if (e.key === 'Escape' && isMobileMenuOpen) {
        setIsMobileMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [isOnboardingOpen, isPaletteOpen, isMobileMenuOpen, openPalette]);

  const handlePaletteCreateProject = useCallback(() => {
    if (dashboardHandlersRef.current?.openNewProject) {
      dashboardHandlersRef.current.openNewProject();
    } else {
      setIsShellWizardOpen(true);
    }
  }, []);

  const handlePaletteImportGithub = useCallback(() => {
    if (dashboardHandlersRef.current?.openImportGithub) {
      dashboardHandlersRef.current.openImportGithub();
    } else {
      setIsShellWizardOpen(true);
    }
  }, []);

  const handlePaletteCreateTask = useCallback(() => {
    if (dashboardHandlersRef.current?.openCreateTask) {
      dashboardHandlersRef.current.openCreateTask();
    } else {
      setIsShellTaskOpen(true);
    }
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex h-screen w-full overflow-hidden bg-[var(--dn-bg-canvas)] font-sans text-[var(--dn-text-primary)]">
        {/* Mobile Sidebar Backdrop */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              key="mobile-backdrop"
              variants={modalBackdropVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              aria-hidden="true"
              className="fixed inset-0 z-40 bg-[var(--dn-bg-overlay)] backdrop-blur-[2px] md:hidden"
              onClick={() => setIsMobileMenuOpen(false)}
            />
          )}
        </AnimatePresence>

        {/* Persistent Sidebar */}
        <Sidebar
          isCollapsed={isSidebarCollapsed}
          onToggle={() => setIsSidebarCollapsed((v) => !v)}
          isMobileMenuOpen={isMobileMenuOpen}
          onMobileClose={() => setIsMobileMenuOpen(false)}
          onNavigate={requestShellNavigation}
        />

        {/* Main Content Column */}
        <div className="flex min-w-0 flex-1 flex-col">
          <TopNavbar
            onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
            onOpenCommandPalette={openPalette}
            onNavigate={requestShellNavigation}
          />

          <main ref={mainRef} className="relative flex-1 overflow-y-auto overflow-x-hidden">
            <div className="flex min-h-full flex-col">
              <PageTransition routeKey={location.pathname} className="flex-1">
                <Outlet
                  context={{
                    syncShellProjects,
                    registerDashboardShell,
                    openCommandPalette: openPalette,
                    registerNavigationGuard,
                  }}
                />
              </PageTransition>
              <DashboardFooter onNavigate={requestShellNavigation} />
            </div>
          </main>
        </div>

        <CommandPalette
          isOpen={isPaletteOpen}
          onClose={() => setIsPaletteOpen(false)}
          projects={shellProjects}
          onCreateProject={handlePaletteCreateProject}
          onImportGithub={handlePaletteImportGithub}
          onCreateTask={handlePaletteCreateTask}
          onNavigate={requestShellNavigation}
        />

        <CreateProjectWizard
          isOpen={isShellWizardOpen}
          onClose={() => setIsShellWizardOpen(false)}
          onProjectCreated={(created) => {
            if (created) {
              setShellProjects((prev) => [created, ...prev]);
            }
            setIsShellWizardOpen(false);
          }}
        />

        <CreateTaskModal
          isOpen={isShellTaskOpen}
          onClose={() => setIsShellTaskOpen(false)}
        />

        {hasLoadedOnboarding && (
          <Suspense fallback={null}>
            <WelcomeOnboarding
              isOpen={isOnboardingOpen}
              userName={user?.name}
              onSkip={() => dismissOnboarding('skipped')}
              onComplete={() => dismissOnboarding('completed')}
              onCreateFirstProject={() => {
                dismissOnboarding('completed');
                window.setTimeout(() => {
                  handlePaletteCreateProject();
                }, 140);
              }}
            />
          </Suspense>
        )}
      </div>
    </MotionConfig>
  );
}
