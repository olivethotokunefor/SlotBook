import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Copy } from 'lucide-react';

interface CopyButtonProps {
  onCopy: () => void | Promise<void>;
  /** Solid color hex used for the 4 tiny paper-tear confetti squares. */
  confettiColor?: string;
  label?: string;
  size?: 'sm' | 'md';
  variant?: 'primary' | 'secondary';
  className?: string;
  disabled?: boolean;
}

const CONFETTI_VECTORS = [
  { x: -18, y: -22, r: -28 },
  { x: 16, y: -24, r: 34 },
  { x: -24, y: -4, r: -48 },
  { x: 22, y: -6, r: 22 },
];

export function CopyButton({
  onCopy,
  confettiColor = '#C2501E',
  label = 'Copy',
  size = 'md',
  variant = 'primary',
  className = '',
  disabled = false,
}: CopyButtonProps) {
  const prefersReducedMotion = useReducedMotion();
  const [copied, setCopied] = useState(false);
  const [burstId, setBurstId] = useState(0);

  const handleClick = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (disabled) return;
    await onCopy();
    setCopied(true);
    setBurstId((id) => id + 1);
    window.setTimeout(() => setCopied(false), 1500);
  };

  const sizeClass =
    size === 'sm' ? 'px-3 py-1.5 text-xs gap-1.5' : 'px-4 py-2 text-sm gap-2';
  const variantClass = variant === 'primary' ? 'btn-primary' : 'btn-secondary';

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled}
      className={`relative inline-flex items-center justify-center whitespace-nowrap cursor-pointer ${variantClass} ${sizeClass} ${className}`}
      aria-live="polite"
    >
      {/* 4 solid paper-tear confetti squares on click */}
      {!prefersReducedMotion && (
        <AnimatePresence>
          {copied &&
            CONFETTI_VECTORS.map((vec, idx) => (
              <motion.span
                key={`${burstId}-${idx}`}
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-1/2 h-2 w-2 rounded-[1px]"
                style={{
                  backgroundColor: idx === 1 ? 'var(--ink)' : confettiColor,
                  marginLeft: '-4px',
                  marginTop: '-4px',
                }}
                initial={{ x: 0, y: 0, rotate: 0, opacity: 1, scale: 0.7 }}
                animate={{
                  x: vec.x,
                  y: vec.y,
                  rotate: vec.r,
                  opacity: 0,
                  scale: 1,
                }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              />
            ))}
        </AnimatePresence>
      )}

      {copied ? (
        <>
          <svg
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
          >
            <motion.path
              d="M3 8.5L6.5 12L13 4.5"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={prefersReducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            />
          </svg>
          <span>Copied</span>
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}
