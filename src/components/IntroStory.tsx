import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';

interface IntroStoryProps {
  onDone: () => void;
}

const TOTAL_BEATS = 3;

/**
 * Calm, self-paced Framer Motion intro story right after the splash screen
 * explaining what Slotbook does: organize series, swap {{slots}}, copy fast.
 */
export function IntroStory({ onDone }: IntroStoryProps) {
  const prefersReducedMotion = useReducedMotion();
  const [beat, setBeat] = useState(0);
  const [swapped, setSwapped] = useState(false);

  // Gently toggle the slot preview on Beat 2 while the user reads
  useEffect(() => {
    if (beat !== 1 || prefersReducedMotion) {
      setSwapped(beat === 1);
      return;
    }
    setSwapped(false);
    const first = window.setTimeout(() => setSwapped(true), 1200);
    const interval = window.setInterval(() => {
      setSwapped((prev) => !prev);
    }, 2800);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(interval);
    };
  }, [beat, prefersReducedMotion]);

  const goNext = () => {
    if (beat + 1 < TOTAL_BEATS) {
      setBeat((b) => b + 1);
    } else {
      onDone();
    }
  };

  const goBack = () => {
    if (beat > 0) setBeat((b) => b - 1);
  };

  // Keyboard navigation: ArrowRight/Enter to advance, ArrowLeft to go back, Esc to skip
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onDone();
      } else if (e.key === 'ArrowRight' || e.key === 'Enter') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goBack();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const isLast = beat === TOTAL_BEATS - 1;

  return (
    <motion.div
      role="region"
      aria-label="What Slotbook does"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-bg px-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{
        opacity: 0,
        y: prefersReducedMotion ? 0 : -12,
        transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] },
      }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="flex w-full max-w-lg flex-col items-center text-center">
        {/* Visual stage */}
        <div className="relative mb-9 flex h-[175px] w-full items-center justify-center">
          <AnimatePresence mode="wait">
            {beat === 0 && (
              <motion.div
                key="beat-folders"
                className="relative flex items-center justify-center"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
                transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
              >
                {/* Back folder */}
                <motion.div
                  className="relative -mr-6 w-[148px] rounded-[10px] border-[1.5px] border-shadow bg-surface shadow-[4px_4px_0_0_var(--shadow)]"
                  initial={prefersReducedMotion ? false : { rotate: 0, x: 18, opacity: 0 }}
                  animate={{ rotate: -6, x: -6, opacity: 1 }}
                  transition={{ duration: 0.42, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="h-9 rounded-t-[8.5px] border-b-[1.5px] border-shadow bg-[#2E4A5C] px-3 pt-2 text-left text-xs font-semibold text-[#FBF8F2]">
                    🎞️ The Six
                  </div>
                  <div className="space-y-2 p-3">
                    <div className="h-2 w-4/5 rounded-full bg-border" />
                    <div className="h-2 w-3/5 rounded-full bg-border" />
                  </div>
                </motion.div>

                {/* Front folder */}
                <motion.div
                  className="relative z-10 w-[166px] rounded-[10px] border-[1.5px] border-shadow bg-surface shadow-[5px_5px_0_0_var(--shadow)]"
                  initial={
                    prefersReducedMotion
                      ? false
                      : { rotate: 0, x: -12, opacity: 0, scale: 0.94 }
                  }
                  animate={{ rotate: 3, x: 6, opacity: 1, scale: 1 }}
                  transition={{ duration: 0.42, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="h-10 rounded-t-[8.5px] border-b-[1.5px] border-shadow bg-[#2F5D3A] px-3 pt-2.5 text-left font-serif text-sm font-bold text-[#FBF8F2]">
                    🎬 Mirror Series
                  </div>
                  <div className="space-y-2 p-3.5">
                    <div className="h-2 w-5/6 rounded-full bg-border" />
                    <div className="h-2 w-2/3 rounded-full bg-border" />
                    <div className="pt-1 text-left font-mono text-[0.65rem] text-muted">
                      Scenes · Outfits
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}

            {beat === 1 && (
              <motion.div
                key="beat-slots"
                className="w-full max-w-[400px] rounded-[10px] border-[1.5px] border-shadow bg-surface p-5 text-left shadow-[5px_5px_0_0_var(--shadow)]"
                initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
                transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
              >
                <p className="mb-2 font-mono text-[0.68rem] uppercase tracking-[0.08em] text-muted">
                  Reusable template
                </p>
                <p className="font-mono text-[0.9rem] leading-[1.85] text-ink">
                  Mirror selfie wearing{' '}
                  <motion.span
                    key={swapped ? 'outfit-val' : 'outfit-slot'}
                    initial={prefersReducedMotion ? false : { scale: 0.88, opacity: 0.4 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                    className={`inline-block rounded-[4px] px-1.5 py-[1px] text-[0.8rem] font-semibold ${
                      swapped
                        ? 'border border-shadow bg-[#2F5D3A] text-[#FBF8F2]'
                        : 'bg-accent text-accent-ink'
                    }`}
                  >
                    {swapped ? 'sage linen shirt' : '{{outfit}}'}
                  </motion.span>{' '}
                  in{' '}
                  <motion.span
                    key={swapped ? 'light-val' : 'light-slot'}
                    initial={prefersReducedMotion ? false : { scale: 0.88, opacity: 0.4 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.25, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                    className={`inline-block rounded-[4px] px-1.5 py-[1px] text-[0.8rem] font-semibold ${
                      swapped
                        ? 'border border-shadow bg-[#2F5D3A] text-[#FBF8F2]'
                        : 'bg-accent text-accent-ink'
                    }`}
                  >
                    {swapped ? 'golden hour' : '{{lighting}}'}
                  </motion.span>
                  .
                </p>
              </motion.div>
            )}

            {beat === 2 && (
              <motion.div
                key="beat-copy"
                className="relative flex flex-col items-center gap-4"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="relative">
                  {/* Tiny solid confetti squares */}
                  {!prefersReducedMotion &&
                    [
                      { x: -34, y: -26, r: -24, c: '#C2501E' },
                      { x: 30, y: -28, r: 30, c: '#2F5D3A' },
                      { x: -40, y: 6, r: -42, c: '#B8892B' },
                      { x: 38, y: 8, r: 22, c: 'var(--ink)' },
                    ].map((sq, i) => (
                      <motion.span
                        key={i}
                        aria-hidden="true"
                        className="absolute top-1/2 left-1/2 h-2.5 w-2.5 rounded-[1px]"
                        style={{
                          backgroundColor: sq.c,
                          marginLeft: '-5px',
                          marginTop: '-5px',
                        }}
                        initial={{ x: 0, y: 0, rotate: 0, opacity: 0, scale: 0.5 }}
                        animate={{
                          x: sq.x,
                          y: sq.y,
                          rotate: sq.r,
                          opacity: [0, 1, 0],
                          scale: 1,
                        }}
                        transition={{ duration: 0.7, delay: 0.38, ease: [0.22, 1, 0.36, 1] }}
                      />
                    ))}

                  <motion.div
                    className="inline-flex items-center gap-2.5 rounded-[8px] border-[1.5px] border-shadow bg-accent px-6 py-3 text-base font-bold text-accent-ink shadow-[4px_4px_0_0_var(--shadow)]"
                    initial={prefersReducedMotion ? false : { y: 0 }}
                    animate={
                      prefersReducedMotion
                        ? { y: 0 }
                        : { y: [0, 2.5, 0], scale: [1, 0.97, 1.02, 1] }
                    }
                    transition={{ duration: 0.4, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <svg width="18" height="18" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <motion.path
                        d="M3 8.5L6.5 12L13 4.5"
                        stroke="currentColor"
                        strokeWidth="2.3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={prefersReducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.28, delay: 0.34, ease: [0.22, 1, 0.36, 1] }}
                      />
                    </svg>
                    <span>Copied</span>
                  </motion.div>
                </div>

                <span className="font-mono text-xs text-muted">
                  Ready for Google Flow or any AI tool
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Copy headline for each beat */}
        <div className="min-h-[96px]">
          <AnimatePresence mode="wait">
            {beat === 0 && (
              <motion.div
                key="txt-0"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              >
                <h2
                  className="font-serif text-[1.9rem] font-extrabold leading-tight tracking-[-0.025em] text-ink sm:text-[2.25rem]"
                  style={{ fontVariationSettings: '"opsz" 60' }}
                >
                  Built for recurring characters.
                </h2>
                <p className="mt-2.5 text-base text-muted">
                  Keep every series, scene, character, and outfit organized in tidy folders instead of lost in notes.
                </p>
              </motion.div>
            )}

            {beat === 1 && (
              <motion.div
                key="txt-1"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              >
                <h2
                  className="font-serif text-[1.9rem] font-extrabold leading-tight tracking-[-0.025em] text-ink sm:text-[2.25rem]"
                  style={{ fontVariationSettings: '"opsz" 60' }}
                >
                  Save prompts as fill-in templates.
                </h2>
                <p className="mt-2.5 text-base text-muted">
                  Wrap changing details in{' '}
                  <span className="font-mono text-ink">{'{{slots}}'}</span>. Slotbook remembers your last and favorite values for every slot.
                </p>
              </motion.div>
            )}

            {beat === 2 && (
              <motion.div
                key="txt-2"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              >
                <h2
                  className="font-serif text-[1.9rem] font-extrabold leading-tight tracking-[-0.025em] text-ink sm:text-[2.25rem]"
                  style={{ fontVariationSettings: '"opsz" 60' }}
                >
                  Swap once. Copy in seconds.
                </h2>
                <p className="mt-2.5 text-base text-muted">
                  Hit Copy, tweak an outfit or location, and paste a finished prompt straight into your next take.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Progress dots */}
        <div className="mt-7 flex items-center gap-2" aria-label={`Step ${beat + 1} of ${TOTAL_BEATS}`}>
          {[0, 1, 2].map((idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setBeat(idx)}
              aria-label={`Go to step ${idx + 1}`}
              aria-current={idx === beat ? 'step' : undefined}
              className={`h-2 rounded-full transition-all duration-200 cursor-pointer ${
                idx === beat
                  ? 'w-7 bg-accent'
                  : idx < beat
                    ? 'w-2 bg-ink hover:opacity-80'
                    : 'w-2 bg-border hover:bg-muted'
              }`}
            />
          ))}
        </div>

        {/* Self-paced controls */}
        <div className="mt-7 flex items-center gap-3">
          {beat > 0 && (
            <button
              type="button"
              onClick={goBack}
              className="btn-secondary inline-flex items-center gap-1.5 px-4 py-2.5 text-sm cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Back</span>
            </button>
          )}
          <button
            type="button"
            onClick={goNext}
            className="btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-sm cursor-pointer"
          >
            <span>{isLast ? 'Open Slotbook' : 'Next'}</span>
            {!isLast && (
              <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Subtle skip link */}
      <button
        type="button"
        onClick={onDone}
        className="fixed right-6 bottom-6 font-mono text-xs text-muted underline-offset-4 hover:text-ink hover:underline cursor-pointer"
      >
        Skip
      </button>
    </motion.div>
  );
}
