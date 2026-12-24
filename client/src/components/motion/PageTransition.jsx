import { motion, MotionConfig } from 'motion/react';
import { pageVariants } from './choreography';

/**
 * PageTransition — Immediate compositor-only route entry transition (~220ms)
 * using Motion so navigation never blocks rendering or API requests.
 */
export default function PageTransition({ routeKey, className = '', children }) {
  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        key={routeKey}
        variants={pageVariants}
        initial="initial"
        animate="animate"
        className={className}
      >
        {children}
      </motion.div>
    </MotionConfig>
  );
}
