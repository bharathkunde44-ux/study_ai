import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';
import { CodeBlock } from './CodeBlock';

interface MarkdownRendererProps {
  content: string;
}

/**
 * Normalise LaTeX math delimiters that some models emit so remark-math can
 * parse them.  We only touch content OUTSIDE fenced code blocks and inline
 * code spans so that code examples are never mangled.
 *
 * Conversions:
 *   \[ ... \]   →   $$ ... $$   (display block)
 *   \( ... \)   →   $ ... $     (inline)
 */
function preprocessLaTeX(content: string): string {
  if (!content) return '';

  // Split on fenced code blocks (``` ... ```), keep them as-is
  const fencedParts = content.split(/(```[\s\S]*?```)/g);

  return fencedParts
    .map((part, fenceIndex) => {
      // Odd indexes → inside a fenced code block, leave untouched
      if (fenceIndex % 2 === 1) return part;

      // Split on inline code (`...`), keep those as-is too
      const inlineParts = part.split(/(`[^`\n]+`)/g);

      return inlineParts
        .map((inlinePart, inlineIndex) => {
          if (inlineIndex % 2 === 1) return inlinePart; // inside `...`

          // \[ ... \] → display math
          let out = inlinePart.replace(
            /\\\[([\s\S]*?)\\\]/g,
            (_m, eq) => `\n$$\n${eq.trim()}\n$$\n`,
          );
          // \( ... \) → inline math
          out = out.replace(
            /\\\(([\s\S]*?)\\\)/g,
            (_m, eq) => `$${eq.trim()}$`,
          );
          return out;
        })
        .join('');
    })
    .join('');
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  return (
    <div className="prose-custom">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[[rehypeKatex, { strict: false, throwOnError: false }]]}
        components={{
          code({ className, children, ...props }) {
            const match = /language-(\w+)/.exec(className || '');
            const isInline = !match && !String(children).includes('\n');
            const codeString = String(children).replace(/\n$/, '');

            if (isInline) {
              return (
                <code className={className} {...props}>
                  {children}
                </code>
              );
            }

            return <CodeBlock language={match ? match[1] : 'text'} value={codeString} />;
          },
          a({ href, children }) {
            return (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-400 hover:text-cyan-300 underline underline-offset-4 transition-colors"
              >
                {children}
              </a>
            );
          },
          table({ children }) {
            return (
              <div className="overflow-x-auto my-4 rounded-xl border border-slate-700/60 shadow-lg">
                <table>{children}</table>
              </div>
            );
          },
        }}
      >
        {preprocessLaTeX(content)}
      </ReactMarkdown>
    </div>
  );
};

