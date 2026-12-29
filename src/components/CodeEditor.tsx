import React, { useMemo, useRef } from 'react';

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  onRunShortcut?: () => void;
  minHeight?: number;
  label?: string;
  placeholder?: string;
}

export const CodeEditor: React.FC<CodeEditorProps> = ({
  value,
  onChange,
  onRunShortcut,
  minHeight = 280,
  label = 'Code editor',
  placeholder,
}) => {
  const gutterRef = useRef<HTMLDivElement>(null);

  const lineCount = useMemo(() => Math.max(1, value.split('\n').length), [value]);

  const handleScroll = (e: React.UIEvent<HTMLTextAreaElement>) => {
    if (gutterRef.current) {
      gutterRef.current.scrollTop = e.currentTarget.scrollTop;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && onRunShortcut) {
      e.preventDefault();
      onRunShortcut();
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const next = value.slice(0, start) + '  ' + value.slice(end);
      onChange(next);
      window.requestAnimationFrame(() => {
        target.selectionStart = start + 2;
        target.selectionEnd = start + 2;
      });
    }
  };

  return (
    <div
      className="relative flex overflow-hidden rounded-lg border border-[var(--border-default)] bg-slate-950 font-mono text-[13px] leading-6 text-slate-100"
      style={{ minHeight }}
    >
      <div
        ref={gutterRef}
        aria-hidden="true"
        className="w-11 shrink-0 select-none overflow-hidden border-r border-slate-800 bg-slate-900/90 py-3 pr-2.5 text-right text-slate-500"
      >
        {Array.from({ length: lineCount }, (_, idx) => (
          <div key={idx}>{idx + 1}</div>
        ))}
      </div>
      <textarea
        aria-label={label}
        spellCheck={false}
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        onScroll={handleScroll}
        onKeyDown={handleKeyDown}
        className="code-font min-h-full w-full flex-1 resize-none bg-transparent p-3 text-[13px] leading-6 text-slate-100 outline-none placeholder:text-slate-500"
        style={{ tabSize: 2 }}
      />
    </div>
  );
};
