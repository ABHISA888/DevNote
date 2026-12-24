import { useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/dashboard/Sidebar';
import TopNavbar from '../components/dashboard/TopNavbar';
import DashboardFooter from '../components/dashboard/DashboardFooter';
import { PageTransition } from '../components/motion';

/**
 * DashboardLayout — Persistent Midnight Studio application shell.
 * Keeps Sidebar and TopNavbar mounted across route changes, manages
 * responsive drawer state, and passes workspace search context to outlets.
 */
export default function DashboardLayout() {
  const location = useLocation();
  const mainRef = useRef(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setIsMobileMenuOpen(false);
    setSearchQuery('');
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
      {/* Mobile Sidebar Overlay */}
      {isMobileMenuOpen && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-40 bg-[var(--dn-bg-overlay)] backdrop-blur-[2px] md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Persistent Sidebar */}
      <Sidebar
        isCollapsed={isSidebarCollapsed}
        onToggle={() => setIsSidebarCollapsed((v) => !v)}
        isMobileMenuOpen={isMobileMenuOpen}
        onMobileClose={() => setIsMobileMenuOpen(false)}
      />

      {/* Main Content Column */}
      <div
        className={`flex w-full flex-1 flex-col transition-[margin-left] duration-[var(--dn-motion-standard)] ease-[var(--dn-spring-snappy)] md:w-auto ${
          isSidebarCollapsed ? 'md:ml-[68px]' : 'md:ml-[232px]'
        }`}
      >
        <TopNavbar
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        <main ref={mainRef} className="relative flex-1 overflow-y-auto overflow-x-hidden">
          <div className="flex min-h-full flex-col">
            <PageTransition routeKey={location.pathname} className="flex-1">
              <Outlet context={{ searchQuery, setSearchQuery }} />
            </PageTransition>
            <DashboardFooter />
          </div>
        </main>
      </div>
    </div>
  );
}
