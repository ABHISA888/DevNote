import { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { X, ChevronLeft, ChevronRight, Sparkles, Pencil } from 'lucide-react';
import toast from 'react-hot-toast';
import { modalBackdropVariants, modalPanelVariants } from '../../motion';

import StepIndicator from './StepIndicator';
import BasicInfoStep from './BasicInfoStep';
import ConfigurationStep from './ConfigurationStep';
import IntegrationsStep from './IntegrationsStep';
import TimelineStep from './TimelineStep';
import ReviewStep from './ReviewStep';
import { projectService } from '../../../services/api/projectService';

/**
 * 🎓 TEACHING MOMENT: CreateProjectWizard.jsx
 *
 * WHY ONE MODAL FOR BOTH CREATE AND EDIT?
 * The 5 step sub-components (BasicInfoStep, ConfigurationStep, …) are fully
 * controlled — they receive `projectData` and `onChange`, and know nothing
 * about whether we're creating or editing. This means the wizard shell can
 * simply seed state differently on open and call a different callback on submit.
 *
 * mode="create"  → seeds from INITIAL_PROJECT_DATA, submit calls onProjectCreated
 * mode="edit"    → seeds from initialData (existing project), submit calls onProjectUpdated
 *
 * WHY useEffect TO RE-SEED?
 * If we only seeded in useState() the state would be stale after the first open.
 * useEffect([isOpen]) ensures fresh data every time the dialog is toggled.
 *
 * FUTURE BACKEND INTEGRATION:
 * Create:  POST   /api/projects
 * Edit:    PATCH  /api/projects/:id
 * Only the callback body changes — zero component restructuring.
 */

const INITIAL_PROJECT_DATA = {
  name: '',
  description: '',
  category: '',
  visibility: 'private',
  isFavorite: false,
  templateId: 'blank',
  techStack: [],
  priority: 'Medium',
  estimatedDuration: '',
  githubUrl: '',
  figmaUrl: '',
  apiDocUrl: '',
  postmanUrl: '',
  deploymentUrl: '',
  startDate: '',
  deadline: '',
  reminderToggle: false,
  reminderDaysBefore: 1,
  teamMembers: []
};

/**
 * @param {object}  props
 * @param {boolean}  props.isOpen
 * @param {function} props.onClose
 * @param {'create'|'edit'} [props.mode='create']
 * @param {object|null}    [props.initialData=null]  — existing project's _raw wizard data
 * @param {'manual'|'github'} [props.initialSource='manual']
 * @param {function} [props.onProjectCreated]
 * @param {function} [props.onProjectUpdated]
 */
export default function CreateProjectWizard({
  isOpen,
  onClose,
  mode = 'create',
  initialData = null,
  initialSource = 'manual',
  onProjectCreated,
  onProjectUpdated,
}) {
  const [step, setStep] = useState(1);
  const [projectData, setProjectData] = useState(INITIAL_PROJECT_DATA);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const previousFocusRef = useRef(null);

  // Helper to format Date string to YYYY-MM-DD for date inputs
  const formatDateToInput = (dateString) => {
    if (!dateString) return '';
    try {
      const d = new Date(dateString);
      if (isNaN(d.getTime())) return '';
      return d.toISOString().split('T')[0];
    } catch (err) {
      return '';
    }
  };

  // Re-seed state each time the modal opens and restore focus on close.
  useEffect(() => {
    if (isOpen) {
      previousFocusRef.current = document.activeElement;
      setStep(1);
      setIsSubmitting(false);
      if (mode === 'edit' && initialData) {
        setProjectData({
          ...INITIAL_PROJECT_DATA,
          ...initialData,
          startDate: formatDateToInput(initialData.startDate),
          deadline: formatDateToInput(initialData.deadline),
        });
      } else {
        setProjectData(INITIAL_PROJECT_DATA);
      }
    } else if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
      const target = previousFocusRef.current;
      previousFocusRef.current = null;
      requestAnimationFrame(() => {
        if (document.contains(target)) target.focus();
      });
    }
  }, [isOpen, mode, initialData]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  const handleUpdate = (fields) => {
    setProjectData((prev) => ({ ...prev, ...fields }));
  };

  const handleEditStep = (stepNumber) => {
    setStep(stepNumber);
  };

  const validateStep = () => {
    switch (step) {
      case 1:
        return (
          projectData.name.trim() !== '' &&
          projectData.description.trim() !== '' &&
          projectData.category !== ''
        );
      case 2:
        return projectData.techStack.length > 0;
      case 3:
        return true; // Optional fields
      case 4:
        if (!projectData.deadline) return false;
        if (projectData.startDate && projectData.deadline) {
          return new Date(projectData.deadline) >= new Date(projectData.startDate);
        }
        return true;
      case 5:
        return true;
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (validateStep()) {
      setStep((prev) => prev + 1);
    } else {
      toast.error('Please complete all required fields and verify configurations.');
    }
  };

  const handlePrev = () => {
    setStep((prev) => Math.max(prev - 1, 1));
  };

  const handleCreateProject = async () => {
    try {
      // 🎓 TEACHING MOMENT: Data Integrity Mapping
      // Before posting, we transform the local UI state fields to strict backend schema types.
      const payload = {
        name: String(projectData.name || '').trim(),
        description: String(projectData.description || '').trim(),
        category: projectData.category || undefined,
        visibility: projectData.visibility || 'private',
        isFavorite: Boolean(projectData.isFavorite),
        isPinned: Boolean(projectData.isPinned),
        templateId: projectData.templateId || 'blank',
        themeColor: projectData.themeColor || '#6366f1',
        techStack: Array.isArray(projectData.techStack) ? projectData.techStack.map(String) : [],
        priority: projectData.priority || 'Medium',
        estimatedDuration: String(projectData.estimatedDuration || '').trim() || undefined,
        githubUrl: String(projectData.githubUrl || '').trim() || undefined,
        figmaUrl: String(projectData.figmaUrl || '').trim() || undefined,
        apiDocUrl: String(projectData.apiDocUrl || '').trim() || undefined,
        postmanUrl: String(projectData.postmanUrl || '').trim() || undefined,
        deploymentUrl: String(projectData.deploymentUrl || '').trim() || undefined,
        reminderToggle: Boolean(projectData.reminderToggle),
        reminderDaysBefore: Number(projectData.reminderDaysBefore || 1),
        teamMembers: projectData.teamMembers || [],
        status: projectData.status || 'Todo'
      };

      // Ensure dates are parsed only if they are not empty, preventing CastError
      if (projectData.startDate && projectData.startDate.trim() !== '') {
        payload.startDate = new Date(projectData.startDate).toISOString();
      }
      if (projectData.deadline && projectData.deadline.trim() !== '') {
        payload.deadline = new Date(projectData.deadline).toISOString();
      }

      const result = await projectService.createProject(payload);
      
      if (result.success) {
        toast.success(`Successfully initialized project: ${result.data.name}!`);
        onProjectCreated && onProjectCreated(result.data);
        
        // Reset state & Close modal
        setStep(1);
        setProjectData(INITIAL_PROJECT_DATA);
        onClose();
      } else {
        toast.error(result.message || 'Failed to create project.');
      }
    } catch (error) {
      console.error('Error creating project:', error);
      const serverMessage = error.response?.data?.message || error.response?.data?.errors?.join(', ') || 'Failed to connect to server.';
      toast.error(serverMessage);
    }
  };

  const handleUpdateProject = async () => {
    try {
      const payload = {
        name: String(projectData.name || '').trim(),
        description: String(projectData.description || '').trim(),
        category: projectData.category || undefined,
        visibility: projectData.visibility || 'private',
        isFavorite: Boolean(projectData.isFavorite),
        isPinned: Boolean(projectData.isPinned),
        templateId: projectData.templateId || 'blank',
        themeColor: projectData.themeColor || '#6366f1',
        techStack: Array.isArray(projectData.techStack) ? projectData.techStack.map(String) : [],
        priority: projectData.priority || 'Medium',
        estimatedDuration: String(projectData.estimatedDuration || '').trim() || undefined,
        githubUrl: String(projectData.githubUrl || '').trim() || undefined,
        figmaUrl: String(projectData.figmaUrl || '').trim() || undefined,
        apiDocUrl: String(projectData.apiDocUrl || '').trim() || undefined,
        postmanUrl: String(projectData.postmanUrl || '').trim() || undefined,
        deploymentUrl: String(projectData.deploymentUrl || '').trim() || undefined,
        reminderToggle: Boolean(projectData.reminderToggle),
        reminderDaysBefore: Number(projectData.reminderDaysBefore || 1),
        teamMembers: projectData.teamMembers || [],
        status: projectData.status || 'Todo'
      };

      if (projectData.startDate && projectData.startDate.trim() !== '') {
        payload.startDate = new Date(projectData.startDate).toISOString();
      }
      if (projectData.deadline && projectData.deadline.trim() !== '') {
        payload.deadline = new Date(projectData.deadline).toISOString();
      }

      const projectId = projectData._id || projectData.id;
      const result = await projectService.updateProject(projectId, payload);
      
      if (result.success) {
        toast.success(`Successfully updated project: ${result.data.name}!`);
        onProjectUpdated && onProjectUpdated(result.data);
        onClose();
      } else {
        toast.error(result.message || 'Failed to update project.');
      }
    } catch (error) {
      console.error('Error updating project:', error);
      const serverMessage = error.response?.data?.message || error.response?.data?.errors?.join(', ') || 'Failed to connect to server.';
      toast.error(serverMessage);
    }
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      if (mode === 'edit') {
        await handleUpdateProject();
      } else {
        await handleCreateProject();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStepContent = () => {
    switch (step) {
      case 1:
        return (
          <BasicInfoStep
            projectData={projectData}
            onChange={handleUpdate}
            initialSource={mode === 'create' ? initialSource : 'manual'}
          />
        );
      case 2:
        return <ConfigurationStep projectData={projectData} onChange={handleUpdate} />;
      case 3:
        return <IntegrationsStep projectData={projectData} onChange={handleUpdate} />;
      case 4:
        return <TimelineStep projectData={projectData} onChange={handleUpdate} />;
      case 5:
        return <ReviewStep projectData={projectData} onEditStep={handleEditStep} />;
      default:
        return null;
    }
  };

  const progressPercent = (step / 5) * 100;
  const isNextDisabled = !validateStep();

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="create-project-wizard-backdrop"
            variants={modalBackdropVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            onClick={(e) => {
              if (e.target === e.currentTarget && !isSubmitting) onClose();
            }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-0 sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-label={mode === 'edit' ? 'Edit Project' : 'Initialize Project'}
          >
            {/* Centered modal container */}
            <motion.div
              key="create-project-wizard-panel"
              variants={modalPanelVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="relative flex h-full w-full flex-col overflow-hidden border border-[var(--dn-border-default)] bg-[var(--dn-bg-canvas)] text-[var(--dn-text-primary)] shadow-2xl sm:h-[86vh] sm:max-w-4xl sm:rounded-[var(--dn-radius-xl)]"
            >
              {/* Progress Bar Header wrapper */}
              <div className="h-1 w-full bg-[var(--dn-border-subtle)]">
                <div
                  className="h-full bg-[var(--dn-brand-primary)] transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              {/* Wizard Header */}
              <div className="flex items-center justify-between border-b border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] px-5 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-[var(--dn-radius-md)] border border-[var(--dn-brand-primary)]/25 bg-[var(--dn-brand-primary-subtle)] text-[var(--dn-brand-primary-text)]">
                    {mode === 'edit' ? <Pencil size={16} /> : <Sparkles size={16} />}
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold tracking-tight text-[var(--dn-text-primary)]">
                      {mode === 'edit' ? 'Edit Project' : 'Create Project'}
                    </h2>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--dn-text-muted)]">
                      Step {step} of 5
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => !isSubmitting && onClose()}
                  className="rounded-[var(--dn-radius-md)] p-1.5 text-[var(--dn-text-muted)] transition hover:bg-[var(--dn-bg-elevated)] hover:text-[var(--dn-text-primary)] disabled:opacity-40"
                  aria-label="Close wizard"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Horizontal Step Nav Indicators */}
              <StepIndicator currentStep={step} />

              {/* Scrollable Form Area */}
              <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-8">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={step}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {renderStepContent()}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Footer Navigation Bar */}
              <div className="flex items-center justify-between border-t border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] px-5 py-4 sm:px-8">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={step === 1 ? onClose : handlePrev}
                  className="flex items-center gap-1.5 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] px-4 py-2 text-xs font-medium text-[var(--dn-text-secondary)] transition hover:border-[var(--dn-border-strong)] hover:text-[var(--dn-text-primary)] disabled:opacity-50"
                >
                  {step === 1 ? 'Cancel' : <><ChevronLeft size={14} /> Back</>}
                </button>

                {step < 5 ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    disabled={isNextDisabled || isSubmitting}
                    className={`flex items-center gap-1.5 rounded-[var(--dn-radius-md)] px-5 py-2 text-xs font-semibold transition ${
                      isNextDisabled || isSubmitting
                        ? 'cursor-not-allowed border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] text-[var(--dn-text-muted)]'
                        : 'bg-[var(--dn-brand-primary-btn)] text-[var(--dn-text-on-brand)] hover:bg-[var(--dn-brand-primary-hover)] active:scale-[0.98]'
                    }`}
                  >
                    Next <ChevronRight size={14} />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={handleSubmit}
                    className="flex items-center gap-1.5 rounded-[var(--dn-radius-md)] bg-[var(--dn-brand-primary-btn)] px-5 py-2 text-xs font-semibold text-[var(--dn-text-on-brand)] transition hover:bg-[var(--dn-brand-primary-hover)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isSubmitting
                      ? mode === 'edit'
                        ? 'Saving...'
                        : 'Creating...'
                      : mode === 'edit'
                      ? 'Save Changes'
                      : 'Create Project'}
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
