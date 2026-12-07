import React, { useState } from 'react';

interface Props {
  content: string;
}

const SpoilerTag: React.FC<{ text: string }> = ({ text }) => {
  const [revealed, setRevealed] = useState(false);

  return (
    <span
      onClick={() => setRevealed(!revealed)}
      title={revealed ? 'Click to hide spoiler' : 'Click to reveal spoiler'}
      className={`px-1.5 py-0.5 rounded cursor-pointer transition select-none ${
        revealed
          ? 'bg-[#4e5058]/60 text-[#dbdee1]'
          : 'bg-[#1e1f22] text-transparent hover:bg-[#232428]'
      }`}
    >
      {text}
    </span>
  );
};

export const MarkdownMessage: React.FC<Props> = ({ content }) => {
  // Handle fenced multi-line code blocks (```code```)
  const blockParts = content.split(/(```[\s\(\S\)]*?```)/g);

  const parseInline = (text: string) => {
    const tokenRegex =
      /(\*\*[^*]+\*\*|\*[^*]+\*|~~[^~]+~~|`[^`]+`|\|\|[^|]+\|\||@[a-zA-Z0-9_]+|https?:\/\/[^\s<]+)/g;

    return text.split(tokenRegex).map((part, i) => {
      if (!part) return null;

      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        return (
          <strong key={i} className="font-extrabold text-white">
            {part.slice(2, -2)}
          </strong>
        );
      }

      if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
        return (
          <em key={i} className="italic text-[#e3e5e8]">
            {part.slice(1, -1)}
          </em>
        );
      }

      if (part.startsWith('~~') && part.endsWith('~~') && part.length > 4) {
        return (
          <del key={i} className="line-through text-[#949ba4]">
            {part.slice(2, -2)}
          </del>
        );
      }

      if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
        return (
          <code
            key={i}
            className="bg-[#1e1f22] text-[#f8f8f2] font-mono text-xs px-1.5 py-0.5 rounded border border-black/30"
          >
            {part.slice(1, -1)}
          </code>
        );
      }

      if (part.startsWith('||') && part.endsWith('||') && part.length > 4) {
        return <SpoilerTag key={i} text={part.slice(2, -2)} />;
      }

      if (part.startsWith('@')) {
        return (
          <span
            key={i}
            className="bg-[#5865f2]/30 text-[#c9cdfb] font-semibold px-1 rounded hover:bg-[#5865f2] hover:text-white cursor-pointer"
          >
            {part}
          </span>
        );
      }

      if (part.startsWith('http://') || part.startsWith('https://')) {
        return (
          <a
            key={i}
            href={part}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#00a8fc] hover:underline break-all"
          >
            {part}
          </a>
        );
      }

      return <React.Fragment key={i}>{part}</React.Fragment>;
    });
  };

  return (
    <div className="text-[#dbdee1] text-sm break-words leading-relaxed">
      {blockParts.map((block, index) => {
        if (block.startsWith('```') && block.endsWith('```') && block.length > 6) {
          const codeText = block.slice(3, -3).replace(/^\n/, '');
          return (
            <pre
              key={index}
              className="my-1.5 bg-[#1e1f22] border border-[#111214] text-[#e3e5e8] font-mono text-xs p-3 rounded-lg overflow-x-auto select-text"
            >
              <code>{codeText}</code>
            </pre>
          );
        }

        // Handle blockquotes (> quote) line by line
        return block.split('\n').map((line, lineIdx) => {
          if (line.startsWith('> ')) {
            return (
              <div
                key={`${index}-${lineIdx}`}
                className="border-l-4 border-[#4e5058] pl-3 my-1 text-[#b5bac1]"
              >
                {parseInline(line.slice(2))}
              </div>
            );
          }

          return (
            <p key={`${index}-${lineIdx}`} className="min-h-[1.25rem]">
              {parseInline(line)}
            </p>
          );
        });
      })}
    </div>
  );
};
