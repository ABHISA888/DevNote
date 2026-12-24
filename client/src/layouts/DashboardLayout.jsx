import { useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/dashboard/Sidebar';
import TopNavbar from '../components/dashboard/TopNavbar';
import DashboardFooter from '../components/dashboard/DashboardFooter';
import { PageTransition } from '../components/motion';

/**
 * DashboardLayout — Persistent authenticated application shell.
 * Keeps Sidebar and TopNavbar mounted across route changes while applying
 * lightweight compositor-only PageTransition animations to the active outlet.
 */
export default function DashboardLayout() {
  const location = useLocation();
  const mainRef = useRef(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Close mobile drawer and reset main scroll container on route navigation
  useEffect(() => {
    setIsMobileMenuOpen(false);
    if (mainRef.current) {
      mainRef.current.scrollTop = 0;
    }
  }, [location.pathname]);

  useEffect(() => {
    if (!isMobileMenuOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMobileMenuOpen]);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[var(--dn-bg-canvas)] font-sans text-[var(--dn-text-primary)]">
      {/* ── Mobile Sidebar Overlay ── */}
      {isMobileMenuOpen && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-40 bg-[var(--dn-bg-overlay)] backdrop-blur-[2px] md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* ── Persistent Sidebar ── */}
      <Sidebar
        isCollapsed={isSidebarCollapsed}
        onToggle={() => setIsSidebarCollapsed((v) => !v)}
        isMobileMenuOpen={isMobileMenuOpen}
        onMobileClose={() => setIsMobileMenuOpen(false)}
      />

      {/* ── Main Content Column ── */}
      <div
        className={`flex flex-1 flex-col w-full md:w-auto transition-[margin-left] duration-[var(--dn-motion-standard)] ease-[var(--dn-spring-snappy)] ${
          isSidebarCollapsed ? 'md:ml-20' : 'md:ml-64'
        }`}
      >
        <TopNavbar onOpenMobileMenu={() => setIsMobileMenuOpen(true)} />

        <main ref={mainRef} className="relative flex-1 overflow-y-auto overflow-x-hidden">
          <div className="flex min-h-full flex-col">
            <PageTransition routeKey={location.pathname} className="flex-1">
              <Outlet />
            </PageTransition>
            <DashboardFooter />
          </div>
        </main>
      </div>
    </div>
  );
}
