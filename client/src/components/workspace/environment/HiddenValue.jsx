import { useState, useEffect, useRef } from 'react';
import { Eye, EyeOff, Copy, Check, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { envVarService } from '../../../services/api/envVarService';

const AUTO_CLEAR_MS = 30000;

/**
 * Encapsulates secret masking and explicit Owner-only server reveal/copy.
 * Revealed values live strictly in local component state and are cleared
 * automatically on hide, timeout, prop change, or unmount.
 */
export default function HiddenValue({
  value,
  isSecret = false,
  needsMigration = false,
  projectId,
  envVarId,
  isOwner = false,
}) {
  const [isVisible, setIsVisible] = useState(false);
  const [revealedValue, setRevealedValue] = useState(null);
  const [isRevealing, setIsRevealing] = useState(false);
  const [copied, setCopied] = useState(false);
  const clearTimerRef = useRef(null);

  const clearRevealedState = () => {
    if (clearTimerRef.current) {
      clearTimeout(clearTimerRef.current);
      clearTimerRef.current = null;
    }
    setRevealedValue(null);
    setIsVisible(false);
  };

  useEffect(() => {
    clearRevealedState();
    return () => {
      if (clearTimerRef.current) {
        clearTimeout(clearTimerRef.current);
        clearTimerRef.current = null;
      }
    };
  }, [projectId, envVarId, isSecret, isOwner]);

  const scheduleAutoClear = () => {
    if (clearTimerRef.current) {
      clearTimeout(clearTimerRef.current);
    }
    clearTimerRef.current = setTimeout(() => {
      setRevealedValue(null);
      setIsVisible(false);
      clearTimerRef.current = null;
    }, AUTO_CLEAR_MS);
  };

  const handleToggleVisibility = async () => {
    if (!isSecret) {
      setIsVisible((prev) => !prev);
      return;
    }

    if (isVisible) {
      clearRevealedState();
      return;
    }

    if (!isOwner) {
      toast.error('Only the project owner can reveal secret values.');
      return;
    }

    if (needsMigration) {
      toast.error('Legacy secret must be migrated before it can be revealed.');
      return;
    }

    try {
      setIsRevealing(true);
      const res = await envVarService.revealEnvVar(projectId, envVarId);
      if (res.success && res.data?.value !== undefined) {
        setRevealedValue(res.data.value);
        setIsVisible(true);
        scheduleAutoClear();
      } else {
        toast.error(res.message || 'Failed to reveal secret value.');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reveal secret value.');
    } finally {
      setIsRevealing(false);
    }
  };

  const handleCopy = async () => {
    if (!isSecret) {
      await navigator.clipboard.writeText(value ?? '');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      return;
    }

    if (!isOwner) {
      toast.error('Only the project owner can copy secret values.');
      return;
    }

    if (needsMigration) {
      toast.error('Legacy secret must be migrated before it can be copied.');
      return;
    }

    try {
      setIsRevealing(true);
      let secretToCopy = revealedValue;
      if (secretToCopy === null) {
        const res = await envVarService.revealEnvVar(projectId, envVarId);
        if (!res.success || res.data?.value === undefined) {
          toast.error(res.message || 'Failed to reveal secret value.');
          return;
        }
        secretToCopy = res.data.value;
      }
      await navigator.clipboard.writeText(secretToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to copy secret value.');
    } finally {
      setIsRevealing(false);
    }
  };

  const displayedText = isSecret
    ? isVisible && revealedValue !== null
      ? revealedValue
      : '••••••••••••••'
    : isVisible
      ? value
      : '••••••••••••••';

  const secretActionDisabled = isSecret && !isOwner;

  return (
    <div className="flex items-center gap-2 min-w-0">
      {/* The value itself — masked or revealed */}
      <span
        className={`text-xs font-mono truncate max-w-[160px] ${
          isVisible ? 'text-slate-700' : 'text-slate-400 tracking-[4px]'
        }`}
      >
        {displayedText}
      </span>

      {/* Visibility toggle */}
      <button
        type="button"
        onClick={handleToggleVisibility}
        disabled={isRevealing || secretActionDisabled}
        className={`shrink-0 transition p-1 rounded ${
          secretActionDisabled
            ? 'text-slate-300 cursor-not-allowed'
            : 'text-slate-400 hover:text-slate-700'
        }`}
        aria-label={isVisible ? 'Hide value' : 'Reveal value'}
        title={
          secretActionDisabled
            ? 'Only the project owner can reveal secret values'
            : isVisible
              ? 'Hide'
              : 'Reveal'
        }
      >
        {isRevealing ? (
          <Loader2 size={14} className="animate-spin" />
        ) : isVisible ? (
          <EyeOff size={14} />
        ) : (
          <Eye size={14} />
        )}
      </button>

      {/* Copy button */}
      <button
        type="button"
        onClick={handleCopy}
        disabled={isRevealing || secretActionDisabled}
        className={`shrink-0 transition p-1 rounded ${
          secretActionDisabled
            ? 'text-slate-300 cursor-not-allowed'
            : copied
              ? 'text-primary-500'
              : 'text-slate-400 hover:text-slate-700'
        }`}
        aria-label="Copy value"
        title={
          secretActionDisabled
            ? 'Only the project owner can copy secret values'
            : copied
              ? 'Copied!'
              : 'Copy'
        }
      >
        {copied ? <Check size={14} /> : <Copy size={14} />}
      </button>
    </div>
  );
}
