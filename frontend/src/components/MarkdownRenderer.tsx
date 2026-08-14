import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface MarkdownRendererProps {
  content: string;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  // Split markdown by code blocks (```lang ... ```)
  const parts = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-2.5 leading-relaxed text-slate-300">
      {parts.map((part, index) => {
        if (part.startsWith('```') && part.endsWith('```')) {
          // Code block rendering
          const lines = part.slice(3, -3).split('\n');
          const firstLine = lines[0].trim();
          
          const hasLang = firstLine && !firstLine.includes(' ') && firstLine.length < 20;
          const language = hasLang ? firstLine : 'code';
          const codeContent = (hasLang ? lines.slice(1) : lines).join('\n').trim();

          return (
            <div key={index} className="my-4 overflow-hidden rounded-xl border border-chatBg-border bg-slate-950 font-mono text-sm shadow-xl shadow-black/30">
              <div className="flex items-center justify-between border-b border-chatBg-border bg-chatBg-sidebar/90 px-4 py-2.5 text-xs text-slate-400">
                <span className="font-semibold uppercase tracking-wider text-slate-400">{language}</span>
                <button
                  onClick={() => copyToClipboard(codeContent, index)}
                  aria-label="Copy code to clipboard"
                  className="flex items-center gap-1.5 hover:text-white transition-colors p-1 rounded hover:bg-slate-800"
                >
                  {copiedIndex === index ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-chatBrand-accent" />
                      <span className="text-chatBrand-accent font-medium text-[11px]">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span className="font-medium text-[11px]">Copy code</span>
                    </>
                  )}
                </button>
              </div>
              <div className="overflow-x-auto p-4 text-slate-200">
                <pre><code className={`language-${language}`}>{codeContent}</code></pre>
              </div>
            </div>
          );
        } else {
          // Plain text rendering with block structures (lists, paragraphs, headers)
          const blockParts = part.split(/\n\n+/);
          return blockParts.map((block, blockIdx) => {
            const trimmed = block.trim();
            if (!trimmed) return null;

            // Handle headers
            if (trimmed.startsWith('# ')) {
              return <h1 key={`h1-${blockIdx}`} className="text-2xl font-bold text-white mt-4 mb-2 first:mt-0">{renderInline(trimmed.slice(2))}</h1>;
            }
            if (trimmed.startsWith('## ')) {
              return <h2 key={`h2-${blockIdx}`} className="text-xl font-bold text-white mt-4 mb-2 first:mt-0">{renderInline(trimmed.slice(3))}</h2>;
            }
            if (trimmed.startsWith('### ')) {
              return <h3 key={`h3-${blockIdx}`} className="text-lg font-semibold text-white mt-3 mb-1 first:mt-0">{renderInline(trimmed.slice(4))}</h3>;
            }

            // Handle list checking
            const lines = trimmed.split('\n');
            const isBulletList = lines.every(line => line.trim().startsWith('- ') || line.trim().startsWith('* '));
            const isNumberedList = lines.every(line => /^\d+\.\s/.test(line.trim()));

            if (isBulletList) {
              return (
                <ul key={`ul-${blockIdx}`} className="list-disc list-outside space-y-1.5 my-3 pl-5">
                  {lines.map((line, lineIdx) => {
                    const cleanLine = line.trim().replace(/^[-*]\s+/, '');
                    return <li key={lineIdx} className="text-slate-300 leading-relaxed">{renderInline(cleanLine)}</li>;
                  })}
                </ul>
              );
            }

            if (isNumberedList) {
              return (
                <ol key={`ol-${blockIdx}`} className="list-decimal list-outside space-y-1.5 my-3 pl-5">
                  {lines.map((line, lineIdx) => {
                    const cleanLine = line.trim().replace(/^\d+\.\s+/, '');
                    return <li key={lineIdx} className="text-slate-300 leading-relaxed">{renderInline(cleanLine)}</li>;
                  })}
                </ol>
              );
            }

            // Normal text block
            return (
              <p key={`p-${blockIdx}`} className="my-2 leading-relaxed">
                {lines.map((line, lineIdx) => (
                  <React.Fragment key={lineIdx}>
                    {renderInline(line)}
                    {lineIdx < lines.length - 1 && <br />}
                  </React.Fragment>
                ))}
              </p>
            );
          });
        }
      })}
    </div>
  );
};

// Sub-parser for inline formatting like bolding, italics, and backtick code segments
function renderInline(text: string): React.ReactNode {
  // Matches: `code`, **bold**, *italic*
  const regex = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  const parts = text.split(regex);
  
  return parts.map((part, idx) => {
    if (!part) return null;
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={idx} className="font-semibold text-white">{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return <em key={idx} className="italic text-slate-200">{part.slice(1, -1)}</em>;
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code key={idx} className="bg-slate-900/90 border border-slate-800 px-1.5 py-0.5 rounded font-mono text-xs text-chatBrand-primary select-all">
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}
