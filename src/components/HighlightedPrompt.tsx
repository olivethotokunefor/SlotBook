import { parsePromptSegments } from '../utils/slots';

interface HighlightedPromptProps {
  text: string;
  /** Live slot values to swap in (used in copy dialog preview). */
  values?: Record<string, string>;
  /** Slot key currently focused — pulses the matching chip once. */
  focusedSlotKey?: string | null;
  /** Recently updated slot key — briefly highlights the changed value. */
  changedSlotKey?: string | null;
  /** Clamp lines visually on index cards. */
  lineClamp?: number;
  className?: string;
}

export function HighlightedPrompt({
  text,
  values,
  focusedSlotKey,
  changedSlotKey,
  lineClamp,
  className = '',
}: HighlightedPromptProps) {
  const segments = parsePromptSegments(text);

  return (
    <p
      className={`font-mono text-[0.83rem] leading-[1.65] text-ink whitespace-pre-wrap break-words ${
        lineClamp === 4 ? 'line-clamp-4' : lineClamp === 3 ? 'line-clamp-3' : ''
      } ${className}`}
    >
      {segments.map((segment, index) => {
        if (segment.kind === 'text') {
          return <span key={`t-${index}`}>{segment.value}</span>;
        }

        const filled = values?.[segment.key]?.trim();
        const isFocused = focusedSlotKey === segment.key;
        const isChanged = changedSlotKey === segment.key;

        if (filled) {
          return (
            <span
              key={`v-${index}-${isFocused ? 'f' : 'n'}-${filled}`}
              className={`inline rounded-[4px] px-1 py-0.5 font-semibold transition-colors duration-200 ${
                isChanged
                  ? 'bg-accent text-accent-ink'
                  : 'border border-accent/50 bg-accent/15 text-ink'
              } ${isFocused ? 'slot-pulse-active' : ''}`}
            >
              {filled}
            </span>
          );
        }

        return (
          <span
            key={`s-${index}-${isFocused ? 'f' : 'n'}`}
            className={`inline-block rounded-[4px] bg-accent px-1.5 py-[1px] text-[0.76rem] font-medium leading-[1.35] text-accent-ink align-baseline ${
              isFocused ? 'slot-pulse-active' : ''
            }`}
          >
            {`{{${segment.label}}}`}
          </span>
        );
      })}
    </p>
  );
}
