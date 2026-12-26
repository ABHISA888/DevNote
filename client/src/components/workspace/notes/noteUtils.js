/**
 * Pure helpers for Stage 2+ Note primitives and Markdown rendering.
 */

const SAFE_URL_PROTOCOLS = new Set(['http:', 'https:', 'mailto:']);

/**
 * Sanitize link/image URLs extracted from Markdown AST.
 * Allows relative anchors/paths (`#...`, `/...`, `./...`, `../...`) and
 * strictly `http:`, `https:`, and `mailto:` schemes. Rejects `javascript:`,
 * `data:`, `vbscript:`, control-character-obfuscated URLs, etc. by returning `''`.
 */
export function sanitizeMarkdownUrl(rawUrl) {
  if (typeof rawUrl !== 'string') return '';
  // Strip ASCII control chars (0x00-0x1F, 0x7F) used to evade scheme checks
  const cleaned = Array.from(rawUrl)
    .filter((ch) => {
      const code = ch.charCodeAt(0);
      return code >= 32 && code !== 127;
    })
    .join('')
    .trim();
  if (!cleaned) return '';

  if (
    cleaned.startsWith('#') ||
    cleaned.startsWith('/') && !cleaned.startsWith('//') ||
    cleaned.startsWith('./') ||
    cleaned.startsWith('../')
  ) {
    return cleaned;
  }

  try {
    const parsed = new URL(cleaned);
    if (SAFE_URL_PROTOCOLS.has(parsed.protocol.toLowerCase())) {
      return cleaned;
    }
  } catch {
    // Reject relative scheme-less URLs with unknown protocols (`javascript:...` etc.)
    if (!cleaned.includes(':') && !cleaned.startsWith('//')) {
      return cleaned;
    }
  }

  return '';
}

/**
 * Safely derive an author display label from Note metadata.
 * Legacy MongoDB Note records may have `createdBy` or `owner` as a raw ObjectId string
 * rather than a populated `{ _id, name, email }` object.
 */
export function getNoteAuthorLabel(note) {
  if (!note || typeof note !== 'object') return null;

  const candidates = [note.updatedBy, note.createdBy, note.owner];
  for (const actor of candidates) {
    if (actor && typeof actor === 'object') {
      if (typeof actor.name === 'string' && actor.name.trim()) {
        return actor.name.trim();
      }
      if (typeof actor.email === 'string' && actor.email.trim()) {
        return actor.email.trim().split('@')[0];
      }
    }
  }

  return null;
}

/**
 * Extract a concise plain-text snippet from Markdown content for note cards.
 */
export function getNotePreviewText(content, maxLen = 110) {
  if (typeof content !== 'string' || !content.trim()) {
    return 'No content yet...';
  }

  const plain = content
    .replace(/```[\s\S]*?```/g, ' [code] ')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/[*_~`>|]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!plain) return 'No content yet...';
  return plain.length > maxLen ? `${plain.slice(0, maxLen).trimEnd()}...` : plain;
}

/**
 * Format timestamp compactly for note cards (`Just now`, `5m ago`, `2h ago`, `Dec 24`).
 */
export function formatNoteRelativeDate(dateVal) {
  if (!dateVal) return 'Just now';
  const parsed = new Date(dateVal);
  if (Number.isNaN(parsed.getTime())) return 'Just now';

  const diffMs = Math.max(0, Date.now() - parsed.getTime());
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;

  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Compute word and character counts for Markdown editor status bar.
 */
export function computeNoteMetrics(content) {
  if (typeof content !== 'string' || !content) {
    return { words: 0, chars: 0 };
  }
  const chars = content.length;
  const trimmed = content.trim();
  const words = trimmed ? trimmed.split(/\s+/).length : 0;
  return { words, chars };
}

/**
 * Format saved time for editor save status badge.
 */
export function formatSavedTimestamp(dateVal) {
  if (!dateVal) return '';
  const parsed = new Date(dateVal);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

/**
 * Extract string user ID from populated or unpopulated project owner.
 */
export function resolveProjectOwnerId(project) {
  if (!project || !project.owner) return '';
  if (typeof project.owner === 'object' && project.owner._id) {
    return String(project.owner._id);
  }
  return String(project.owner);
}

/**
 * Apply Markdown syntax transformation around current textarea selection.
 * Pure string helper preserving cursor/selection positions accurately.
 */
export function computeMarkdownFormat(text, selectionStart, selectionEnd, actionId) {
  const source = typeof text === 'string' ? text : '';
  const start = Math.max(0, Math.min(selectionStart ?? source.length, source.length));
  const end = Math.max(start, Math.min(selectionEnd ?? start, source.length));
  const selected = source.slice(start, end);

  const wrapInline = (prefix, suffix, placeholder) => {
    const body = selected || placeholder;
    const inserted = `${prefix}${body}${suffix}`;
    const nextText = `${source.slice(0, start)}${inserted}${source.slice(end)}`;
    return {
      nextText,
      selectionStart: start + prefix.length,
      selectionEnd: start + prefix.length + body.length,
    };
  };

  const prefixLines = (prefix, placeholder) => {
    if (selected.includes('\n')) {
      const formatted = selected
        .split('\n')
        .map((line) => `${prefix}${line}`)
        .join('\n');
      const nextText = `${source.slice(0, start)}${formatted}${source.slice(end)}`;
      return {
        nextText,
        selectionStart: start,
        selectionEnd: start + formatted.length,
      };
    }

    const needLeadingNewline = start > 0 && source[start - 1] !== '\n' ? '\n' : '';
    const body = selected || placeholder;
    const inserted = `${needLeadingNewline}${prefix}${body}`;
    const nextText = `${source.slice(0, start)}${inserted}${source.slice(end)}`;
    const bodyStart = start + needLeadingNewline.length + prefix.length;
    return {
      nextText,
      selectionStart: bodyStart,
      selectionEnd: bodyStart + body.length,
    };
  };

  switch (actionId) {
    case 'h1':
      return prefixLines('# ', 'Heading 1');
    case 'h2':
      return prefixLines('## ', 'Heading 2');
    case 'h3':
      return prefixLines('### ', 'Heading 3');
    case 'bold':
      return wrapInline('**', '**', 'bold text');
    case 'italic':
      return wrapInline('*', '*', 'italic text');
    case 'inlineCode':
      return wrapInline('`', '`', 'code');
    case 'bullet':
      return prefixLines('- ', 'List item');
    case 'number':
      return prefixLines('1. ', 'List item');
    case 'checklist':
      return prefixLines('- [ ] ', 'Task item');
    case 'quote':
      return prefixLines('> ', 'Quote');
    case 'link': {
      const label = selected || 'link text';
      const urlPlaceholder = 'https://';
      const inserted = `[${label}](${urlPlaceholder})`;
      const nextText = `${source.slice(0, start)}${inserted}${source.slice(end)}`;
      const urlStart = start + label.length + 3;
      return {
        nextText,
        selectionStart: urlStart,
        selectionEnd: urlStart + urlPlaceholder.length,
      };
    }
    case 'codeBlock': {
      const needLead = start > 0 && source[start - 1] !== '\n' ? '\n' : '';
      const needTrail = end < source.length && source[end] !== '\n' ? '\n' : '';
      const body = selected || '// code here';
      const inserted = `${needLead}\`\`\`javascript\n${body}\n\`\`\`${needTrail}`;
      const nextText = `${source.slice(0, start)}${inserted}${source.slice(end)}`;
      const codeStart = start + needLead.length + '```javascript\n'.length;
      return {
        nextText,
        selectionStart: codeStart,
        selectionEnd: codeStart + body.length,
      };
    }
    case 'table': {
      const needLead = start > 0 && source[start - 1] !== '\n' ? '\n' : '';
      const tableSnippet =
        '| Column 1 | Column 2 |\n| --- | --- |\n| Value 1 | Value 2 |\n';
      const inserted = `${needLead}${tableSnippet}`;
      const nextText = `${source.slice(0, start)}${inserted}${source.slice(end)}`;
      const colStart = start + needLead.length + 2;
      return {
        nextText,
        selectionStart: colStart,
        selectionEnd: colStart + 'Column 1'.length,
      };
    }
    default:
      return { nextText: source, selectionStart: start, selectionEnd: end };
  }
}
