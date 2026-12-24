import { Plus } from 'lucide-react';
import { motion } from 'motion/react';
import { useAuth } from '../../context/AuthContext';
import { BlurText, Magnet } from '../reactbits';
import { Button } from '../ui';
import { Github } from '../common/BrandIcons';
import { DN_EASE } from '../motion';

function getGreetingPrefix() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export default function WelcomeSection({
  projectCount = 0,
  activeProjectCount = 0,
  openTaskCount = 0,
  onNewProject,
  onImportGithub,
  animateActions = true,
}) {
  const { user } = useAuth();
  const firstName = user?.name?.trim()?.split(' ')[0] || 'Developer';
  const greeting = `${getGreetingPrefix()}, ${firstName}`;

  const summary =
    projectCount > 0
      ? `${activeProjectCount} active ${
          activeProjectCount === 1 ? 'workspace' : 'workspaces'
        } · ${openTaskCount} open ${openTaskCount === 1 ? 'task' : 'tasks'}`
      : 'Create a project or import a GitHub repository to start your workspace.';

  return (
    <div className="mb-6 flex flex-col gap-4 border-b border-[var(--dn-border-subtle)] pb-6 lg:flex-row lg:items-end lg:justify-between">
      <div className="min-w-0">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--dn-brand-primary-text)]">
          Workspace · Overview
        </p>
        <BlurText
          as="h1"
          text={greeting}
          animateBy="words"
          direction="bottom"
          delay={38}
          stepDuration={0.22}
          blur={4}
          distance={8}
          className="mt-1.5 font-sans text-2xl font-semibold tracking-[-0.025em] text-[var(--dn-text-primary)] sm:text-[28px]"
        />
        <p className="mt-1.5 text-sm text-[var(--dn-text-secondary)]">{summary}</p>
      </div>

      <motion.div
        initial={animateActions ? { opacity: 0, y: 8 } : false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.26, delay: 0.1, ease: DN_EASE }}
        className="flex flex-wrap items-center gap-2.5"
      >
        <Magnet padding={42} magnetStrength={4} maxOffset={3}>
          <Button
            variant="primary"
            size="md"
            leftIcon={<Plus size={15} aria-hidden="true" />}
            onClick={onNewProject}
          >
            New Project
          </Button>
        </Magnet>

        <Button
          variant="secondary"
          size="md"
          leftIcon={<Github size={15} aria-hidden="true" />}
          onClick={onImportGithub}
        >
          Import GitHub
        </Button>
      </motion.div>
    </div>
  );
}
