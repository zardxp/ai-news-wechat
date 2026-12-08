import { Fragment, type ReactNode } from 'react';

const TOKEN_RE = /(\*\*[^*\n]+?\*\*|`[^`\n]+?`)/g;

/**
 * 轻量内联富文本渲染：仅解析 `**加粗**` 与 `` `代码` ``，不使用 dangerouslySetInnerHTML，
 * 以确保划词选字与飞书任务摘要提取完全稳定。
 */
export function renderInlineMarkdown(text: string): ReactNode {
  if (!text || (!text.includes('**') && !text.includes('`'))) {
    return text;
  }

  const parts = text.split(TOKEN_RE);
  return parts.map((part, idx) => {
    if (!part) return null;
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-bold text-slate-950">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="mx-0.5 rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[0.88em] font-medium text-[#1e40af]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}
