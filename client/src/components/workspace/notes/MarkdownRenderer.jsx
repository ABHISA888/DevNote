import React, { useMemo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Check, Copy } from 'lucide-react';
import toast from 'react-hot-toast';
import { sanitizeMarkdownUrl } from './noteUtils';

function getHeadingText(children) {
  if (typeof children === 'string') return children;
  if (Array.isArray(children)) {
    return children
      .map((child) => {
        if (typeof child === 'string') return child;
        if (child?.props?.children) return getHeadingText(child.props.children);
        return '';
      })
      .join('');
  }
  if (children?.props?.children) {
    return getHeadingText(children.props.children);
  }
  return '';
}

function MarkdownHeading({ level, children }) {
  const text = getHeadingText(children);
  const id = text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-');
  const Tag = `h${level}`;

  const classes =
    {
      1: 'mt-7 mb-3.5 border-b border-[var(--dn-border-subtle)] pb-2 text-2xl font-semibold tracking-tight text-[var(--dn-text-primary)] first:mt-0',
      2: 'mt-6 mb-3 border-b border-[var(--dn-border-subtle)] pb-1.5 text-xl font-semibold tracking-tight text-[var(--dn-text-primary)]',
      3: 'mt-5 mb-2 text-base font-semibold text-[var(--dn-text-primary)]',
      4: 'mt-4 mb-1.5 text-sm font-semibold text-[var(--dn-text-primary)]',
    }[level] || 'mt-4 mb-1.5 text-sm font-semibold text-[var(--dn-text-primary)]';

  return (
    <Tag id={id || undefined} className={classes}>
      {children}
    </Tag>
  );
}

function FencedCodeBlock({ children }) {
  const [copiedCode, setCopiedCode] = useState(false);

  const codeChild = React.Children.toArray(children)[0];
  const className = codeChild?.props?.className || '';
  const match = /language-([\w-]+)/.exec(className);
  const rawCode = codeChild?.props?.children ?? children;
  const codeString = String(Array.isArray(rawCode) ? rawCode.join('') : rawCode || '').replace(
    /\n$/,
    ''
  );

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(codeString);
      setCopiedCode(true);
      toast.success('Code block copied');
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      toast.error('Failed to copy code');
    }
  };

  return (
    <div className="my-4 overflow-hidden rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-default)] bg-[#111319]">
      <div className="flex select-none items-center justify-between border-b border-white/10 bg-[#0b0d12] px-3.5 py-2 font-mono text-[10px] font-semibold uppercase tracking-widest text-[#8e92a4]">
        <span>{match ? match[1] : 'text'}</span>
        <button
          type="button"
          onClick={handleCopyCode}
          aria-label="Copy code block"
          className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[#a0a3b3] transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dn-border-focus)]"
        >
          {copiedCode ? (
            <Check size={11} className="text-[var(--dn-status-success)]" aria-hidden="true" />
          ) : (
            <Copy size={11} aria-hidden="true" />
          )}
          <span>{copiedCode ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <SyntaxHighlighter
        style={oneDark}
        language={match ? match[1] : 'text'}
        PreTag="div"
        codeTagProps={{ style: { background: 'transparent' } }}
        customStyle={{
          margin: 0,
          background: 'transparent',
          padding: '0.95rem 1rem',
          fontSize: '0.8rem',
          lineHeight: '1.5',
          overflowX: 'auto',
        }}
      >
        {codeString}
      </SyntaxHighlighter>
    </div>
  );
}

/**
 * Reusable, XSS-hardened Markdown Renderer styled with Midnight Studio tokens.
 * - Enables GFM (tables, task checklists, strikethrough, autolinks)
 * - Disables raw HTML (`skipHtml`, no `rehype-raw`)
 * - Rejects `javascript:`, `data:`, and non-http(s)/mailto links & images
 */
export default function MarkdownRenderer({
  content = '',
  emptyMessage = 'Nothing to preview yet. Start writing in Markdown.',
  className = '',
}) {
  const hasContent = typeof content === 'string' && content.trim().length > 0;

  const markdownComponents = useMemo(
    () => ({
      h1: ({ children }) => <MarkdownHeading level={1}>{children}</MarkdownHeading>,
      h2: ({ children }) => <MarkdownHeading level={2}>{children}</MarkdownHeading>,
      h3: ({ children }) => <MarkdownHeading level={3}>{children}</MarkdownHeading>,
      h4: ({ children }) => <MarkdownHeading level={4}>{children}</MarkdownHeading>,
      pre: ({ children }) => <FencedCodeBlock>{children}</FencedCodeBlock>,
      code: ({ node: _node, className: codeClassName, children, ...props }) => (
        <code
          className={`rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-1.5 py-0.5 font-mono text-[0.82em] text-[var(--dn-brand-primary-text)] ${codeClassName || ''}`.trim()}
          {...props}
        >
          {children}
        </code>
      ),
      p: ({ children }) => (
        <p className="my-3 text-sm leading-7 text-[var(--dn-text-secondary)]">
          {children}
        </p>
      ),
      blockquote: ({ children }) => (
        <blockquote className="my-4 rounded-r-[var(--dn-radius-md)] border-l-4 border-[var(--dn-brand-primary)] bg-[var(--dn-brand-primary-subtle)] px-4 py-2.5 text-sm italic text-[var(--dn-text-secondary)]">
          {children}
        </blockquote>
      ),
      a: ({ href, children }) => {
        const safeHref = sanitizeMarkdownUrl(href);
        if (!safeHref) {
          return (
            <span className="text-[var(--dn-text-muted)] line-through" title="Blocked unsafe link">
              {children}
            </span>
          );
        }
        const isExternal = /^https?:\/\//i.test(safeHref);
        return (
          <a
            href={safeHref}
            target={isExternal ? '_blank' : undefined}
            rel={isExternal ? 'noopener noreferrer' : undefined}
            className="font-medium text-[var(--dn-brand-primary-text)] underline decoration-[var(--dn-brand-primary)]/40 underline-offset-4 transition-colors hover:decoration-[var(--dn-brand-primary)]"
          >
            {children}
          </a>
        );
      },
      img: ({ src, alt }) => {
        const safeSrc = sanitizeMarkdownUrl(src);
        if (!safeSrc) return null;
        return (
          <img
            src={safeSrc}
            alt={alt || ''}
            loading="lazy"
            className="mx-auto my-5 block h-auto max-w-full rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)]"
          />
        );
      },
      table: ({ children }) => (
        <div className="my-5 w-full overflow-x-auto rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-default)]">
          <table className="w-full border-collapse text-left text-sm text-[var(--dn-text-secondary)]">
            {children}
          </table>
        </div>
      ),
      thead: ({ children }) => (
        <thead className="border-b border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] font-mono text-[11px] uppercase tracking-wider text-[var(--dn-text-muted)]">
          {children}
        </thead>
      ),
      tbody: ({ children }) => (
        <tbody className="divide-y divide-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)]">
          {children}
        </tbody>
      ),
      tr: ({ children }) => (
        <tr className="transition-colors hover:bg-[var(--dn-bg-elevated)]/60">
          {children}
        </tr>
      ),
      th: ({ children }) => (
        <th className="px-4 py-2.5 font-semibold text-[var(--dn-text-primary)]">
          {children}
        </th>
      ),
      td: ({ children }) => <td className="px-4 py-2.5">{children}</td>,
      ul: ({ children }) => (
        <ul className="my-3.5 list-disc space-y-1.5 pl-6 text-sm text-[var(--dn-text-secondary)]">
          {children}
        </ul>
      ),
      ol: ({ children }) => (
        <ol className="my-3.5 list-decimal space-y-1.5 pl-6 text-sm text-[var(--dn-text-secondary)]">
          {children}
        </ol>
      ),
      li: ({ children, checked }) => {
        if (checked !== undefined && checked !== null) {
          return (
            <li className="my-1 flex list-none items-start gap-2 text-sm text-[var(--dn-text-secondary)]">
              <input
                type="checkbox"
                checked={checked}
                readOnly
                aria-label="Checklist item"
                className="pointer-events-none mt-1 h-3.5 w-3.5 shrink-0 rounded border-[var(--dn-border-default)] accent-[var(--dn-brand-primary)]"
              />
              <span className={checked ? 'line-through opacity-75' : ''}>{children}</span>
            </li>
          );
        }
        return <li className="my-1 text-sm text-[var(--dn-text-secondary)]">{children}</li>;
      },
      hr: () => <hr className="my-6 border-[var(--dn-border-subtle)]" />,
    }),
    []
  );

  if (!hasContent) {
    return (
      <div
        className={`rounded-[var(--dn-radius-lg)] border border-dashed border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)]/40 px-4 py-8 text-center text-xs italic text-[var(--dn-text-muted)] ${className}`.trim()}
      >
        {emptyMessage}
      </div>
    );
  }

  return (
    <div
      className={`dn-markdown-body max-w-none break-words text-[var(--dn-text-secondary)] ${className}`.trim()}
    >
      <ReactMarkdown
        skipHtml
        remarkPlugins={[remarkGfm]}
        urlTransform={sanitizeMarkdownUrl}
        components={markdownComponents}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
