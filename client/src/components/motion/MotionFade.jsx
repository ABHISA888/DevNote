import { useScrollReveal } from '../../hooks/useScrollReveal';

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
      className={`dn-reveal ${className}`.trim()}
      style={{ '--dn-delay': `${delay}ms`, ...style }}
      {...props}
    >
      {children}
    </Component>
  );
}
