/**
 * Centralized Motion choreography configuration for DevNote V2.
 * All durations, springs, and variants live here so dashboard entrances,
 * shell interactions, command palette, and modals stay coordinated.
 */

export const DN_EASE = [0.22, 1, 0.36, 1];

export const DN_SPRING = {
  type: 'spring',
  stiffness: 420,
  damping: 34,
  mass: 0.85,
};

export const DN_SPRING_SNAPPY = {
  type: 'spring',
  stiffness: 500,
  damping: 38,
  mass: 0.75,
};

export const pageVariants = {
  initial: { opacity: 0, y: 6 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.22, ease: DN_EASE },
  },
  exit: {
    opacity: 0,
    y: -4,
    transition: { duration: 0.14, ease: DN_EASE },
  },
};

export const dashboardContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.065,
      delayChildren: 0.02,
    },
  },
};

export const dashboardSectionVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.3,
      ease: DN_EASE,
    },
  },
};

export const dropdownVariants = {
  initial: { opacity: 0, y: -4, scale: 0.97 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.15, ease: DN_EASE },
  },
  exit: {
    opacity: 0,
    y: -4,
    scale: 0.97,
    transition: { duration: 0.11, ease: DN_EASE },
  },
};

export const modalBackdropVariants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.18, ease: DN_EASE } },
  exit: { opacity: 0, transition: { duration: 0.14, ease: DN_EASE } },
};

export const modalPanelVariants = {
  initial: { opacity: 0, y: 10, scale: 0.98 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.22, ease: DN_EASE },
  },
  exit: {
    opacity: 0,
    y: 6,
    scale: 0.985,
    transition: { duration: 0.15, ease: DN_EASE },
  },
};

export const listItemVariants = {
  initial: { opacity: 0, y: 6 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.2, ease: DN_EASE },
  },
  exit: {
    opacity: 0,
    scale: 0.97,
    transition: { duration: 0.14, ease: DN_EASE },
  },
};
