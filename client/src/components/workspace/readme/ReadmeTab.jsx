import { useCallback, useEffect, useMemo, useState } from 'react';
import { BookOpen, Check, Copy, FileText, RefreshCw } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { projectService } from '../../../services/api/projectService';
import toast from 'react-hot-toast';

const getHeadingText = (children) => {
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
};

function MarkdownHeading({ level, children }) {
  const text = getHeadingText(children);
  const id = text.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-');
  const Tag = `h${level}`;

  const classes =
    {
      1: 'mt-8 mb-4 border-b border-[var(--dn-border-subtle)] pb-2.5 text-2xl font-semibold tracking-tight text-[var(--dn-text-primary)] first:mt-0',
      2: 'mt-7 mb-3 border-b border-[var(--dn-border-subtle)] pb-2 text-xl font-semibold tracking-tight text-[var(--dn-text-primary)]',
      3: 'mt-5 mb-2 text-base font-semibold text-[var(--dn-text-primary)]',
      4: 'mt-4 mb-2 text-sm font-semibold text-[var(--dn-text-primary)]',
    }[level] || 'mt-4 mb-2 text-sm font-semibold text-[var(--dn-text-primary)]';

  return (
    <Tag id={id} className={classes}>
      {children}
    </Tag>
  );
}

function MarkdownCode({ inline, className, children, ...props }) {
  const match = /language-(\w+)/.exec(className || '');
  const [copiedCode, setCopiedCode] = useState(false);
  const codeString = String(children).replace(/\n$/, '');

  const handleCopyCode = () => {
    navigator.clipboard.writeText(codeString);
    setCopiedCode(true);
    toast.success('Code block copied');
    setTimeout(() => setCopiedCode(false), 2000);
  };

  if (inline) {
    return (
      <code
        className="rounded-[var(--dn-radius-sm)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-elevated)] px-1.5 py-0.5 font-mono text-xs text-[var(--dn-brand-primary-text)]"
        {...props}
      >
        {children}
      </code>
    );
  }

  return (
    <div className="my-5 overflow-hidden rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-default)] bg-[#111319]">
      <div className="flex select-none items-center justify-between border-b border-white/10 bg-[#0b0d12] px-4 py-2 font-mono text-[10px] font-semibold uppercase tracking-widest text-[#8e92a4]">
        <span>{match ? match[1] : 'code'}</span>
        <button
          type="button"
          onClick={handleCopyCode}
          className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[#a0a3b3] transition-colors hover:bg-white/5 hover:text-white"
        >
          {copiedCode ? <Check size={11} className="text-[var(--dn-status-success)]" /> : <Copy size={11} />}
          <span>{copiedCode ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <SyntaxHighlighter
        style={oneDark}
        language={match ? match[1] : 'text'}
        PreTag="div"
        customStyle={{
          margin: 0,
          background: 'transparent',
          padding: '1rem',
          fontSize: '0.78rem',
          lineHeight: '1.45',
          overflowX: 'auto',
        }}
        {...props}
      >
        {codeString}
      </SyntaxHighlighter>
    </div>
  );
}

export default function ReadmeTab({ project }) {
  const projectId = project?._id || project?.id;
  const [readme, setReadme] = useState(project?.readme || '');
  const [loading, setLoading] = useState(!project?.readme);
  const [copied, setCopied] = useState(false);

  const fetchReadmeData = useCallback(async () => {
    if (!projectId) return;
    try {
      setLoading(true);
      const res = await projectService.getProjectReadme(projectId);
      if (res.success) {
        setReadme(res.readme || '');
      }
    } catch (err) {
      console.error('Error fetching readme:', err);
      toast.error('Failed to load README content.');
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    fetchReadmeData();
  }, [fetchReadmeData]);

  const sections = useMemo(() => {
    if (!readme) return [];

    const headingRegex = /^(#{1,3})\s+(.+)$/gm;
    const list = [];
    let match;

    while ((match = headingRegex.exec(readme)) !== null) {
      const level = match[1].length;
      const title = match[2].trim();

      const cleanTitle = title
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/`([^`]+)`/g, '$1')
        .replace(/\*\*([^*]+)\*\*/g, '$1')
        .replace(/\*([^*]+)\*/g, '$1');

      const id = cleanTitle.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-');
      list.push({ id, title: cleanTitle, level });
    }

    if (list.length === 0) {
      list.push({ id: 'readme-top', title: 'Overview', level: 1 });
    }

    return list;
  }, [readme]);

  const handleCopy = () => {
    navigator.clipboard.writeText(readme);
    setCopied(true);
    toast.success('README copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  const markdownComponents = useMemo(
    () => ({
      h1: ({ children }) => <MarkdownHeading level={1}>{children}</MarkdownHeading>,
      h2: ({ children }) => <MarkdownHeading level={2}>{children}</MarkdownHeading>,
      h3: ({ children }) => <MarkdownHeading level={3}>{children}</MarkdownHeading>,
      h4: ({ children }) => <MarkdownHeading level={4}>{children}</MarkdownHeading>,
      code: MarkdownCode,
      pre: ({ children }) => <>{children}</>,
      table: ({ children }) => (
        <div className="my-5 w-full overflow-x-auto rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-default)]">
          <table className="w-full border-collapse text-left text-sm text-[var(--dn-text-secondary)]">
            {children}
          </table>
        </div>
      ),
      thead: ({ children }) => (
        <thead className="border-b border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] font-mono text-xs uppercase tracking-wider text-[var(--dn-text-muted)]">
          {children}
        </thead>
      ),
      tbody: ({ children }) => (
        <tbody className="divide-y divide-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)]">
          {children}
        </tbody>
      ),
      tr: ({ children }) => <tr className="transition-colors hover:bg-[var(--dn-bg-elevated)]/60">{children}</tr>,
      th: ({ children }) => <th className="px-4 py-3 font-semibold text-[var(--dn-text-primary)]">{children}</th>,
      td: ({ children }) => <td className="px-4 py-3">{children}</td>,
      blockquote: ({ children }) => (
        <blockquote className="my-4 rounded-r-[var(--dn-radius-md)] border-l-4 border-[var(--dn-brand-primary)] bg-[var(--dn-brand-primary-subtle)] px-4 py-3 text-sm italic text-[var(--dn-text-secondary)]">
          {children}
        </blockquote>
      ),
      img: ({ src, alt }) => (
        <img
          src={src}
          alt={alt || ''}
          className="mx-auto my-5 block h-auto max-w-full rounded-[var(--dn-radius-lg)] border border-[var(--dn-border-subtle)]"
        />
      ),
      ul: ({ children }) => <ul className="my-4 list-disc space-y-1.5 pl-6 text-sm text-[var(--dn-text-secondary)]">{children}</ul>,
      ol: ({ children }) => <ol className="my-4 list-decimal space-y-1.5 pl-6 text-sm text-[var(--dn-text-secondary)]">{children}</ol>,
      li: ({ children, checked }) => {
        if (checked !== undefined && checked !== null) {
          return (
            <li className="my-1 flex list-none items-start gap-2 text-sm text-[var(--dn-text-secondary)]">
              <input
                type="checkbox"
                checked={checked}
                readOnly
                className="mt-1 h-3.5 w-3.5 rounded border-[var(--dn-border-default)] accent-[var(--dn-brand-primary)]"
              />
              <span>{children}</span>
            </li>
          );
        }
        return <li className="my-1 text-sm text-[var(--dn-text-secondary)]">{children}</li>;
      },
      p: ({ children }) => <p className="my-3 text-sm leading-7 text-[var(--dn-text-secondary)]">{children}</p>,
      a: ({ href, children }) => (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-[var(--dn-brand-primary-text)] underline-offset-4 hover:underline"
        >
          {children}
        </a>
      ),
    }),
    []
  );

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8" aria-label="Loading README" role="status">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="h-64 animate-pulse rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] lg:col-span-3" />
          <div className="h-96 animate-pulse rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] lg:col-span-9" />
        </div>
      </div>
    );
  }

  if (!readme) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] text-[var(--dn-text-muted)]">
          <FileText size={22} />
        </div>
        <h3 className="text-base font-semibold text-[var(--dn-text-primary)]">
          No README Available
        </h3>
        <p className="mt-2 text-xs leading-relaxed text-[var(--dn-text-secondary)]">
          This workspace does not have a cached README yet. Ensure the project links to an accessible GitHub repository containing a README.md file.
        </p>
        <button
          type="button"
          onClick={fetchReadmeData}
          className="mt-6 inline-flex items-center gap-1.5 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-surface)] px-4 py-2 text-xs font-medium text-[var(--dn-text-primary)] transition-colors hover:border-[var(--dn-border-strong)] hover:bg-[var(--dn-bg-elevated)]"
        >
          <RefreshCw size={12} /> Sync Repository
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Heading Navigation */}
        <aside className="lg:col-span-3">
          <nav
            aria-label="README outline"
            className="rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-4 lg:sticky lg:top-20"
          >
            <h4 className="mb-3 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--dn-text-muted)]">
              Document Outline
            </h4>
            <div className="flex max-h-[65vh] flex-col gap-1 overflow-y-auto pr-1">
              {sections.map((sec, idx) => (
                <button
                  key={`${sec.id}-${idx}`}
                  type="button"
                  onClick={() => {
                    const el = document.getElementById(sec.id);
                    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  className={`flex items-center gap-2 rounded-[var(--dn-radius-sm)] px-2.5 py-1.5 text-left text-xs font-medium text-[var(--dn-text-secondary)] transition-colors hover:bg-[var(--dn-bg-elevated)] hover:text-[var(--dn-text-primary)] ${
                    sec.level === 2 ? 'pl-5' : sec.level === 3 ? 'pl-7' : ''
                  }`}
                >
                  <BookOpen size={11} className="shrink-0 text-[var(--dn-text-muted)]" />
                  <span className="truncate">{sec.title}</span>
                </button>
              ))}
            </div>
          </nav>
        </aside>

        {/* Rendered Document */}
        <article className="lg:col-span-9">
          <div className="rounded-[var(--dn-radius-xl)] border border-[var(--dn-border-subtle)] bg-[var(--dn-bg-surface)] p-5 shadow-[var(--dn-shadow-xs)] sm:p-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--dn-border-subtle)] pb-4">
              <div className="flex items-center gap-2">
                <FileText size={16} className="text-[var(--dn-brand-primary-text)]" />
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--dn-text-primary)]">
                  README.md
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={fetchReadmeData}
                  className="inline-flex items-center gap-1.5 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] px-2.5 py-1 font-mono text-[11px] font-medium text-[var(--dn-text-secondary)] transition-colors hover:border-[var(--dn-border-strong)] hover:text-[var(--dn-text-primary)]"
                >
                  <RefreshCw size={11} /> Refresh
                </button>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 rounded-[var(--dn-radius-md)] border border-[var(--dn-border-default)] bg-[var(--dn-bg-elevated)] px-2.5 py-1 font-mono text-[11px] font-medium text-[var(--dn-text-secondary)] transition-colors hover:border-[var(--dn-border-strong)] hover:text-[var(--dn-text-primary)]"
                >
                  {copied ? <Check size={11} className="text-[var(--dn-status-success)]" /> : <Copy size={11} />}
                  <span>{copied ? 'Copied' : 'Copy Raw'}</span>
                </button>
              </div>
            </div>

            <div id="readme-top" className="min-w-0">
              <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
                {readme}
              </ReactMarkdown>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
