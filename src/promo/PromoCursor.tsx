import { AnimatePresence, motion } from 'framer-motion';

interface PromoCursorProps {
  /** Position in 1080×1350 stage coordinates. */
  x: number;
  y: number;
  visible?: boolean;
  /** Toggle true for ~220ms during a simulated click. */
  clicking?: boolean;
}

/**
 * Animated editorial pointer with hard offset shadow and crisp solid click ring.
 * Matches the Slotbook warm paper/ink look (no blur glows).
 */
export function PromoCursor({
  x,
  y,
  visible = true,
  clicking = false,
}: PromoCursorProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 z-50"
          initial={{ opacity: 0, x, y }}
          animate={{
            opacity: 1,
            x,
            y,
            scale: clicking ? 0.84 : 1,
          }}
          exit={{ opacity: 0 }}
          transition={{
            x: { duration: 0.48, ease: [0.22, 1, 0.36, 1] },
            y: { duration: 0.48, ease: [0.22, 1, 0.36, 1] },
            scale: { duration: 0.11, ease: 'easeOut' },
            opacity: { duration: 0.18 },
          }}
          style={{ transformOrigin: '4px 4px' }}
        >
          {/* Crisp flat click ring */}
          <AnimatePresence>
            {clicking && (
              <motion.span
                className="absolute -top-3 -left-3 h-10 w-10 rounded-full border-[3px] border-[#C2501E]"
                initial={{ scale: 0.35, opacity: 1 }}
                animate={{ scale: 1.55, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              />
            )}
          </AnimatePresence>

          <svg
            width="46"
            height="54"
            viewBox="0 0 34 40"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            style={{ filter: 'none' }}
          >
            {/* Hard offset shadow silhouette */}
            <path
              d="M6 5L29 22.5L18.2 24.4L23.5 35.2L17.8 38L12.6 27.3L6 34.4V5Z"
              fill="#1F1B16"
            />
            {/* Main pointer body */}
            <path
              d="M3 2L26 19.5L15.2 21.4L20.5 32.2L14.8 35L9.6 24.3L3 31.4V2Z"
              fill="#1F1B16"
              stroke="#FBF8F2"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
          </svg>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
