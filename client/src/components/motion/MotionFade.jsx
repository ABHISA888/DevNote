import { useScrollReveal } from '../../hooks/useScrollReveal';

/**
 * MotionFade — Reuses useScrollReveal & CSS compositor transitions
 * for staggered entrances without duplicating IntersectionObservers.
 */
export default function MotionFade({
  as: Component = 'div',
  delay = 0,
  className = '',
  style,
  children,
  ...props
}) {
  const { ref, isVisible } = useScrollReveal({ threshold: 0.08 });

  return (
    <Component
      ref={ref}
      data-visible={isVisible ? 'true' : 'false'}
      style={{ '--dn-delay': `${delay}ms`, ...style }}
      className={`dn-reveal ${className}`.trim()}
      {...props}
    >
      {children}
    </Component>
  );
}
