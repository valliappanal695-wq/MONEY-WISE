import React from "react";

interface SimpleRichTextProps {
  text: string;
  className?: string;
}

function renderInline(line: string, keyPrefix: string): React.ReactNode[] {
  // Tokenize **bold** and *italic* safely into React nodes (never raw HTML)
  const nodes: React.ReactNode[] = [];
  const regex = /(\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let partIdx = 0;

  while ((match = regex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(line.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith("**") && token.endsWith("**")) {
      nodes.push(
        <strong key={`${keyPrefix}-b-${partIdx++}`} className="font-semibold text-white">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith("*") && token.endsWith("*")) {
      nodes.push(
        <em key={`${keyPrefix}-i-${partIdx++}`} className="italic text-slate-300">
          {token.slice(1, -1)}
        </em>
      );
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < line.length) {
    nodes.push(line.slice(lastIndex));
  }
  return nodes;
}

export function SimpleRichText({ text, className = "" }: SimpleRichTextProps) {
  const lines = text.split(/\r?\n/);
  const blocks: React.ReactNode[] = [];
  let listBuffer: string[] = [];

  const flushList = (keySeed: number) => {
    if (listBuffer.length === 0) return;
    blocks.push(
      <ul key={`ul-${keySeed}`} className="list-disc pl-5 space-y-1 my-1.5">
        {listBuffer.map((item, idx) => (
          <li key={`li-${keySeed}-${idx}`}>{renderInline(item, `li-${keySeed}-${idx}`)}</li>
        ))}
      </ul>
    );
    listBuffer = [];
  };

  lines.forEach((rawLine, idx) => {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      flushList(idx);
      return;
    }
    if (trimmed.startsWith("- ") || trimmed.startsWith("• ")) {
      listBuffer.push(trimmed.slice(2).trim());
      return;
    }
    flushList(idx);
    if (trimmed === "English:" || trimmed === "தமிழ்:") {
      blocks.push(
        <p key={`hdr-${idx}`} className="text-xs font-semibold text-emerald-400 pt-2 first:pt-0 tracking-wide">
          {trimmed}
        </p>
      );
      return;
    }
    blocks.push(
      <p key={`p-${idx}`} className="leading-relaxed">
        {renderInline(trimmed, `p-${idx}`)}
      </p>
    );
  });

  flushList(lines.length);

  return <div className={`space-y-1.5 ${className}`}>{blocks}</div>;
}
