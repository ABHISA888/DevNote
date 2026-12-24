/*
 * Adapted from React Bits (https://reactbits.dev) — VariableProximity-JS-TW
 * Copyright (c) 2026 David Haz — MIT + Commons Clause License Condition v1.0
 */
import { Fragment, forwardRef, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

const FONT_IMPORT =
  "@import url('https://fonts.googleapis.com/css2?family=Roboto+Flex:opsz,wght@8..144,200..900&display=swap');";

const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;
const GAUSSIAN_EDGE = Math.exp(-2);

const parseSettings = (settings) =>
  new Map(
    settings
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const [name, value] = part.split(/\s+/);
        return [name.replace(/['"]/g, ''), parseFloat(value)];
      })
  );

const strengthAt = (distance, radius, falloff) => {
  if (distance >= radius) return 0;
  const norm = 1 - distance / radius;
  switch (falloff) {
    case 'exponential':
      return norm * norm;
    case 'gaussian':
      return (Math.exp(-2 * (distance / radius) ** 2) - GAUSSIAN_EDGE) / (1 - GAUSSIAN_EDGE);
    case 'linear':
    default:
      return norm;
  }
};

const VariableProximity = forwardRef((props, ref) => {
  const {
    label = '',
    fromFontVariationSettings = "'wght' 400, 'opsz' 18",
    toFontVariationSettings = "'wght' 900, 'opsz' 96",
    containerRef,
    radius = 120,
    falloff = 'gaussian',
    smoothing = 0.22,
    fromColor,
    toColor,
    scale = 1,
    lift = 0,
    disabled = false,
    className = '',
    style,
    ...restProps
  } = props;

  const rootRef = useRef(null);
  const letterRefs = useRef([]);
  const stateRef = useRef({ pointer: { x: 0, y: 0, active: false }, levels: [], targets: [] });
  const [lineStarts, setLineStarts] = useState(null);

  const setRoot = useCallback(
    (node) => {
      rootRef.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    },
    [ref]
  );

  const axes = useMemo(() => {
    const fromSettings = parseSettings(fromFontVariationSettings);
    const toSettings = parseSettings(toFontVariationSettings);
    return Array.from(fromSettings.entries()).map(([axis, fromValue]) => ({
      axis,
      fromValue,
      toValue: toSettings.get(axis) ?? fromValue,
    }));
  }, [fromFontVariationSettings, toFontVariationSettings]);

  useIsoLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    let frame = 0;
    let live = true;
    let lastWidth = -1;

    const measure = () => {
      frame = 0;
      if (!live) return;
      const words = Array.from(root.querySelectorAll('[data-word]'));
      const breaks = Array.from(root.querySelectorAll('br'));
      const letters = letterRefs.current.filter(Boolean);
      const saved = letters.map((letter) => letter.style.fontVariationSettings);
      const wrap = root.style.whiteSpace;
      root.style.whiteSpace = 'normal';
      breaks.forEach((node) => {
        node.style.display = 'none';
      });
      letters.forEach((letter) => {
        letter.style.fontVariationSettings = fromFontVariationSettings;
      });
      const starts = [];
      let lastTop = null;
      words.forEach((word, index) => {
        const top = word.getBoundingClientRect().top;
        if (lastTop !== null && top > lastTop + 2) starts.push(index);
        lastTop = top;
      });
      letters.forEach((letter, index) => {
        letter.style.fontVariationSettings = saved[index];
      });
      breaks.forEach((node) => {
        node.style.display = '';
      });
      root.style.whiteSpace = wrap;
      const key = starts.join(',');
      setLineStarts((previous) => (previous === key ? previous : key));
    };

    const queue = (entries) => {
      const width = entries?.[0]?.contentRect.width;
      if (width !== undefined) {
        if (Math.abs(width - lastWidth) < 1) return;
        lastWidth = width;
      }
      if (!frame) frame = requestAnimationFrame(measure);
    };

    measure();
    const parent = root.parentElement;
    const observer = parent && typeof ResizeObserver !== 'undefined' ? new ResizeObserver(queue) : null;
    if (parent) observer?.observe(parent);
    document.fonts?.ready.then(() => queue());

    return () => {
      live = false;
      cancelAnimationFrame(frame);
      observer?.disconnect();
    };
  }, [label, fromFontVariationSettings]);

  useEffect(() => {
    const { pointer, levels, targets } = stateRef.current;
    const written = [];
    const painted = [];
    const moved = [];
    const tinted = Boolean(fromColor || toColor);
    const restColor = fromColor || 'currentColor';
    const nearColor = toColor || 'currentColor';
    const growth = (Number(scale) || 1) - 1;
    const rise = Number(lift) || 0;
    const transformed = growth !== 0 || rise !== 0;
    const reduced =
      disabled || (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);

    letterRefs.current.forEach((letter) => {
      if (!letter) return;
      letter.style.fontVariationSettings = fromFontVariationSettings;
      if (!tinted) letter.style.color = '';
      else letter.style.color = fromColor || '';
      letter.style.transform = '';
    });

    if (reduced) return undefined;

    let frame = 0;
    let lastTime = 0;
    let dirty = true;

    const settingsAt = (level) =>
      axes
        .map(({ axis, fromValue, toValue }) => `'${axis}' ${(fromValue + (toValue - fromValue) * level).toFixed(1)}`)
        .join(', ');

    const measure = () => {
      const letters = letterRefs.current;
      targets.length = letters.length;
      targets.fill(0);
      if (!pointer.active) return;

      const area = containerRef?.current?.getBoundingClientRect();
      if (area) {
        const dx = Math.max(area.left - pointer.x, 0, pointer.x - area.right);
        const dy = Math.max(area.top - pointer.y, 0, pointer.y - area.bottom);
        if (dx * dx + dy * dy >= radius * radius) return;
      }

      letters.forEach((letter, index) => {
        if (!letter) return;
        const rect = letter.getBoundingClientRect();
        const distance = Math.hypot(
          pointer.x - (rect.left + rect.width / 2),
          pointer.y - (rect.top + rect.height / 2)
        );
        targets[index] = strengthAt(distance, radius, falloff);
      });
    };

    const tick = (now) => {
      frame = 0;
      const delta = lastTime ? Math.min(now - lastTime, 64) : 16;
      lastTime = now;

      if (dirty) {
        measure();
        dirty = false;
      }

      const ease = smoothing > 0 ? 1 - Math.exp(-delta / (smoothing * 400)) : 1;
      let settling = false;

      letterRefs.current.forEach((letter, index) => {
        if (!letter) return;
        const target = targets[index] ?? 0;
        const current = levels[index] ?? 0;
        let next = current + (target - current) * ease;
        if (Math.abs(target - next) < 0.002) {
          next = target;
        } else {
          settling = true;
        }
        levels[index] = next;

        const settings = next === 0 ? fromFontVariationSettings : settingsAt(next);
        if (written[index] !== settings) {
          written[index] = settings;
          letter.style.fontVariationSettings = settings;
        }

        if (tinted) {
          const paint =
            next === 0
              ? fromColor || ''
              : `color-mix(in oklab, ${restColor} ${((1 - next) * 100).toFixed(1)}%, ${nearColor})`;
          if (painted[index] !== paint) {
            painted[index] = paint;
            letter.style.color = paint;
          }
        }

        if (transformed) {
          const shift =
            next === 0
              ? ''
              : `translateY(${(-rise * next).toFixed(3)}em) scale(${(1 + growth * next).toFixed(3)})`;
          if (moved[index] !== shift) {
            moved[index] = shift;
            letter.style.transform = shift;
          }
        }
      });

      if (settling) {
        frame = requestAnimationFrame(tick);
      } else {
        lastTime = 0;
      }
    };

    const schedule = () => {
      dirty = true;
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const handleMove = (x, y) => {
      pointer.x = x;
      pointer.y = y;
      pointer.active = true;
      schedule();
    };

    const handleMouseMove = (event) => handleMove(event.clientX, event.clientY);
    const handleLeave = () => {
      pointer.active = false;
      schedule();
    };

    const targetNode = containerRef?.current || document.documentElement;
    targetNode.addEventListener('mousemove', handleMouseMove, { passive: true });
    targetNode.addEventListener('mouseleave', handleLeave);
    window.addEventListener('scroll', schedule, { capture: true, passive: true });

    return () => {
      cancelAnimationFrame(frame);
      targetNode.removeEventListener('mousemove', handleMouseMove);
      targetNode.removeEventListener('mouseleave', handleLeave);
      window.removeEventListener('scroll', schedule, { capture: true });
    };
  }, [
    axes,
    fromFontVariationSettings,
    containerRef,
    radius,
    falloff,
    smoothing,
    fromColor,
    toColor,
    scale,
    lift,
    disabled,
    label,
    lineStarts,
  ]);

  const words = label.split(' ');
  const breakSet = new Set(lineStarts ? lineStarts.split(',').map(Number) : []);
  let letterIndex = 0;

  return (
    <>
      <style>{FONT_IMPORT}</style>
      <span
        ref={setRoot}
        className={className}
        style={{
          display: 'inline',
          fontFamily: '"Roboto Flex", var(--dn-font-sans), sans-serif',
          ...(lineStarts !== null ? { whiteSpace: 'nowrap' } : {}),
          ...style,
        }}
        {...restProps}
      >
        {words.map((word, wordIndex) => (
          <Fragment key={wordIndex}>
            {breakSet.has(wordIndex) && <br />}
            <span data-word="" className="inline-block whitespace-nowrap">
              {word.split('').map((letter) => {
                const currentLetterIndex = letterIndex++;
                return (
                  <span
                    key={currentLetterIndex}
                    ref={(el) => {
                      letterRefs.current[currentLetterIndex] = el;
                    }}
                    style={{
                      display: 'inline-block',
                      fontVariationSettings: fromFontVariationSettings,
                      color: fromColor || undefined,
                      transformOrigin: '50% 80%',
                    }}
                    aria-hidden="true"
                  >
                    {letter}
                  </span>
                );
              })}
              {wordIndex < words.length - 1 && <span className="inline-block">&nbsp;</span>}
            </span>
          </Fragment>
        ))}
        <span className="sr-only">{label}</span>
      </span>
    </>
  );
});

VariableProximity.displayName = 'VariableProximity';
export default VariableProximity;
