// Safely merges character index spans to highlight matched letters inside company names, old names, and CINs.
import type { HighlightSpan } from '../lib/search/types';

interface HighlightedTextProps {
  text: string;
  spans?: HighlightSpan[];
  highlightClassName?: string;
}

export function HighlightedText({
  text,
  spans = [],
  highlightClassName = 'rounded-[3px] bg-blue-100/90 px-0.5 text-blue-950 font-semibold',
}: HighlightedTextProps) {
  if (!spans || spans.length === 0) {
    return <>{text}</>;
  }

  // Merge overlapping or adjacent spans safely
  const sorted = [...spans]
    .filter((s) => s.start >= 0 && s.end > s.start && s.start < text.length)
    .sort((a, b) => a.start - b.start);

  if (sorted.length === 0) return <>{text}</>;

  const merged: HighlightSpan[] = [sorted[0]];
  for (let i = 1; i < sorted.length; i++) {
    const prev = merged[merged.length - 1];
    const curr = sorted[i];
    if (curr.start <= prev.end) {
      prev.end = Math.max(prev.end, curr.end);
    } else {
      merged.push({ ...curr });
    }
  }

  const parts: React.ReactNode[] = [];
  let cursor = 0;

  merged.forEach((span, idx) => {
    if (span.start > cursor) {
      parts.push(<span key={`t-${idx}`}>{text.slice(cursor, span.start)}</span>);
    }
    const end = Math.min(text.length, span.end);
    parts.push(
      <mark key={`m-${idx}`} className={highlightClassName}>
        {text.slice(span.start, end)}
      </mark>
    );
    cursor = end;
  });

  if (cursor < text.length) {
    parts.push(<span key="t-end">{text.slice(cursor)}</span>);
  }

  return <>{parts}</>;
}
