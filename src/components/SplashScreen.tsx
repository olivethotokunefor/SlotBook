import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { SlotbookLogo } from './SlotbookLogo';

interface SplashScreenProps {
  onDone: () => void;
}

export function SplashScreen({ onDone }: SplashScreenProps) {
  const prefersReducedMotion = useReducedMotion();
  const [replayKey, setReplayKey] = useState(0);

  useEffect(() => {
    const duration = prefersReducedMotion ? 500 : 2000;
    const timer = window.setTimeout(onDone, duration);

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onDone();
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKey);
    };
  }, [onDone, prefersReducedMotion, replayKey]);

  return (
    <motion.div
      role="button"
      tabIndex={0}
      aria-label="Skip intro"
      onClick={() => onDone()}
      onDoubleClick={(e) => {
        e.stopPropagation();
        setReplayKey((k) => k + 1);
      }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-bg px-6 cursor-pointer"
      initial={{ opacity: 1 }}
      exit={{
        opacity: 0,
        y: prefersReducedMotion ? 0 : -10,
        transition: { duration: 0.26, ease: [0.22, 1, 0.36, 1] },
      }}
    >
      <div className="flex flex-col items-center gap-6">
        <SlotbookLogo
          size="lg"
          animate
          replayKey={replayKey}
          className="flex-col gap-4 sm:flex-row sm:gap-5"
        />

        <motion.p
          className="font-mono text-xs uppercase tracking-[0.14em] text-muted"
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : { duration: 0.3, delay: 0.72, ease: [0.22, 1, 0.36, 1] }
          }
        >
          Slots in. Prompts out.
        </motion.p>
      </div>
    </motion.div>
  );
}
