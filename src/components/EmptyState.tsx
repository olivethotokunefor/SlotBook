import { Plus } from 'lucide-react';

interface EmptyStateProps {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  variant?: 'prompts' | 'collections' | 'search';
}

/** Hand-drawn ink line illustration empty states (no stock art, no AI clichés). */
export function EmptyState({
  message,
  actionLabel,
  onAction,
  variant = 'prompts',
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[10px] border-[1.5px] border-dashed border-border bg-surface/60 px-6 py-14 text-center">
      {variant === 'collections' && (
        <svg
          width="112"
          height="84"
          viewBox="0 0 112 84"
          fill="none"
          aria-hidden="true"
          className="mb-4 text-ink"
        >
          <path
            d="M12 24C12 20 15 17 19 17H40L47 26H93C97 26 100 29 100 33V65C100 69 97 72 93 72H19C15 72 12 69 12 65V24Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M16 37H96"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeDasharray="4 4"
          />
          <rect
            x="40"
            y="45"
            width="32"
            height="16"
            rx="3"
            stroke="currentColor"
            strokeWidth="1.75"
          />
          <path
            d="M48 53H64"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
        </svg>
      )}

      {variant === 'prompts' && (
        <svg
          width="104"
          height="84"
          viewBox="0 0 104 84"
          fill="none"
          aria-hidden="true"
          className="mb-4 text-ink"
        >
          <rect
            x="16"
            y="14"
            width="64"
            height="50"
            rx="6"
            transform="rotate(-4 16 14)"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path
            d="M27 32L58 30M28 42L66 39M29 52L50 50"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <circle cx="77" cy="57" r="14" fill="var(--bg)" stroke="currentColor" strokeWidth="2" />
          <path
            d="M77 51V63M71 57H83"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      )}

      {variant === 'search' && (
        <svg
          width="96"
          height="80"
          viewBox="0 0 96 80"
          fill="none"
          aria-hidden="true"
          className="mb-4 text-ink"
        >
          <circle cx="42" cy="36" r="18" stroke="currentColor" strokeWidth="2" />
          <path
            d="M55 49L72 66"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M34 36H50"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeDasharray="3 3"
          />
        </svg>
      )}

      <p className="max-w-sm text-base text-muted">{message}</p>

      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="btn-primary mt-5 inline-flex items-center gap-2 px-4 py-2 text-sm cursor-pointer"
        >
          <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          <span>{actionLabel}</span>
        </button>
      )}
    </div>
  );
}
