import { useState, useRef, type ReactNode } from "react";
import { getGlossaryEntry } from "@data/glossary";

interface TooltipProps {
  /** Glossary key to look up */
  glossaryKey?: string;
  /** Or provide custom content */
  content?: string;
  children: ReactNode;
}

/**
 * Educational tooltip that shows glossary definitions on hover.
 * Wraps any element and shows a floating tooltip with real-world context.
 */
export function Tooltip({ glossaryKey, content, children }: TooltipProps) {
  const [visible, setVisible] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  const entry = glossaryKey ? getGlossaryEntry(glossaryKey) : null;
  const tooltipText = entry?.definition ?? content;
  const realWorld = entry?.realWorldContext;

  if (!tooltipText) return <>{children}</>;

  const show = () => {
    timeoutRef.current = setTimeout(() => setVisible(true), 300);
  };
  const hide = () => {
    clearTimeout(timeoutRef.current);
    setVisible(false);
  };

  return (
    <span
      className="relative inline-flex cursor-help"
      onMouseEnter={show}
      onMouseLeave={hide}
    >
      <span className="border-b border-dotted border-gray-500">{children}</span>
      {visible && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50
                        bg-game-bg/95 border border-game-border rounded-md
                        p-2 max-w-[280px] shadow-lg animate-fade-in pointer-events-none">
          <p className="text-xs text-gray-300 leading-relaxed">{tooltipText}</p>
          {realWorld && (
            <p className="text-xs text-game-accent mt-1.5 leading-relaxed">
              {realWorld}
            </p>
          )}
        </div>
      )}
    </span>
  );
}
