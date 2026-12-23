import { useId, useState } from 'react';

const PLACEMENT_CLASSES = {
  top: 'bottom-full left-1/2 -translate-x-1/2 mb-1.5',
  bottom: 'top-full left-1/2 -translate-x-1/2 mt-1.5',
  left: 'right-full top-1/2 -translate-y-1/2 mr-1.5',
  right: 'left-full top-1/2 -translate-y-1/2 ml-1.5',
};

export default function Tooltip({
  content,
  placement = 'top',
  className = '',
  children,
}) {
  const [visible, setVisible] = useState(false);
  const tooltipId = useId();

  if (!content) return children;

  const placementClass = PLACEMENT_CLASSES[placement] || PLACEMENT_CLASSES.top;

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setVisible(false);
    }
  };

  return (
    <span
      className={`relative inline-flex items-center ${className}`.trim()}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
      onKeyDown={handleKeyDown}
    >
      <span aria-describedby={visible ? tooltipId : undefined} className="inline-flex">
        {children}
      </span>
      {visible && (
        <span
          id={tooltipId}
          role="tooltip"
          className={`dn-tooltip pointer-events-none absolute z-50 whitespace-nowrap rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-raw-obsidian)] px-2.5 py-1 text-[11px] font-medium text-[var(--dn-raw-ivory)] shadow-[var(--dn-shadow-sm)] ${placementClass}`}
        >
          {content}
        </span>
      )}
    </span>
  );
}
