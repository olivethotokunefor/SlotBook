import { AnimatePresence, motion } from 'framer-motion';

interface PromoCaptionProps {
  /** Small monospace eyebrow tag (e.g. "Step 01" or "Finance → Story"). */
  kicker?: string;
  /** Large bold headline readable on mute. */
  text: string;
  /** Highlight badge style: paper surface or dark ink strip. */
  tone?: 'ink' | 'paper' | 'accent';
  /** Vertical placement preset inside the 1080×1350 frame. */
  position?: 'top' | 'bottom';
}

export function PromoCaption({
  kicker,
  text,
  tone = 'ink',
  position = 'bottom',
}: PromoCaptionProps) {
  const toneClass =
    tone === 'paper'
      ? 'bg-[#FBF8F2] text-[#1F1B16] border-[#1F1B16] shadow-[6px_6px_0_0_#1F1B16]'
      : tone === 'accent'
        ? 'bg-[#C2501E] text-[#FBF8F2] border-[#1F1B16] shadow-[6px_6px_0_0_#1F1B16]'
        : 'bg-[#1F1B16] text-[#FBF8F2] border-[#1F1B16] shadow-[6px_6px_0_0_#C2501E]';

  const posClass =
    position === 'top' ? 'top-[76px]' : 'bottom-[82px]';

  return (
    <div
      className={`pointer-events-none absolute inset-x-0 z-40 flex flex-col items-center px-[72px] text-center ${posClass}`}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={`${kicker ?? ''}-${text}`}
          initial={{ opacity: 0, y: 20, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -14, scale: 0.98 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className={`inline-flex max-w-[920px] flex-col items-center rounded-[12px] border-[2.5px] px-8 py-4 ${toneClass}`}
        >
          {kicker && (
            <span className="mb-1.5 font-mono text-[22px] font-semibold uppercase tracking-[0.12em] opacity-80">
              {kicker}
            </span>
          )}
          <span
            className="font-serif text-[44px] font-extrabold leading-[1.08] tracking-[-0.025em]"
            style={{ fontVariationSettings: '"opsz" 72' }}
          >
            {text}
          </span>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
