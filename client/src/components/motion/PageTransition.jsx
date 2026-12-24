/**
 * PageTransition — Lightweight route-change wrapper (~240ms opacity + 8px transform)
 * scoped to the outlet container so persistent Sidebar & TopNavbar stay mounted.
 */
export default function PageTransition({ routeKey, className = '', children }) {
  return (
    <div key={routeKey} className={`dn-page-enter ${className}`.trim()}>
      {children}
    </div>
  );
}
