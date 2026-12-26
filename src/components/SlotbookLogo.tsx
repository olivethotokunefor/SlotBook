import { useId } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface SlotbookLogoProps {
  /** Visual scale preset. */
  size?: 'sm' | 'md' | 'lg' | 'xl';
  /** Animate the index card sliding down into the slot. */
  animate?: boolean;
  /** Increment to replay the card-slide animation. */
  replayKey?: number;
  /** Show the "Slotbook" wordmark beside the icon. */
  showWordmark?: boolean;
  /** Callback fired once the entrance animation finishes. */
  onAnimationComplete?: () => void;
  className?: string;
}

const SIZE_MAP = {
  sm: { icon: 32, text: 'text-[1.35rem]', gap: 'gap-2.5' },
  md: { icon: 42, text: 'text-[1.75rem]', gap: 'gap-3' },
  lg: { icon: 76, text: 'text-[3.1rem]', gap: 'gap-5' },
  xl: { icon: 96, text: 'text-[3.75rem]', gap: 'gap-6' },
};

/**
 * Redrawn SVG of the Slotbook mark:
 * burnt-orange 6-ring spiral notebook with a dark recessed slot
 * and a cream index card sliding straight into the pocket.
 */
export function SlotbookLogo({
  size = 'md',
  animate = false,
  replayKey = 0,
  showWordmark = true,
  onAnimationComplete,
  className = '',
}: SlotbookLogoProps) {
  const uid = useId().replace(/:/g, '');
  const prefersReducedMotion = useReducedMotion();
  const shouldAnimate = animate && !prefersReducedMotion;
  const preset = SIZE_MAP[size];

  // Spiral ring vertical centers (6 rings evenly spaced along cover)
  const ringYs = [62, 75, 88, 101, 114, 127];

  return (
    <span
      className={`inline-flex items-center select-none ${preset.gap} ${className}`}
      aria-label="Slotbook"
    >
      <svg
        key={replayKey}
        width={preset.icon}
        height={Math.round(preset.icon * (148 / 128))}
        viewBox="0 0 128 148"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-hidden={showWordmark ? true : undefined}
        aria-label={showWordmark ? undefined : 'Slotbook logo'}
        style={{ overflow: 'visible' }}
      >
        <defs>
          {/* Clip region whose bottom edge aligns strictly with the slot opening,
              so the card slides down behind the front cover lip without leaking out. */}
          <clipPath id={`slot-clip-${uid}`}>
            <rect x="0" y="-60" width="128" height="135" />
          </clipPath>
        </defs>

        {/* Notebook group receives a subtle tactile thud when the card lands */}
        <motion.g
          initial={false}
          animate={
            shouldAnimate
              ? { y: [0, 0, 3.2, -0.8, 0] }
              : { y: 0 }
          }
          transition={
            shouldAnimate
              ? {
                  duration: 0.95,
                  times: [0, 0.56, 0.68, 0.82, 1],
                  ease: [0.22, 1, 0.36, 1],
                }
              : undefined
          }
        >
          {/* Outer subtle frame ring for dark-mode spiral/border legibility */}
          <rect
            x="22"
            y="45"
            width="92"
            height="94"
            rx="10"
            fill="var(--accent-light)"
            stroke="var(--logo-frame-ring)"
            strokeWidth="1.5"
          />

          {/* Main notebook cover */}
          <rect
            x="22"
            y="45"
            width="92"
            height="94"
            rx="10"
            fill="#C2501E"
            stroke="#1F1B16"
            strokeWidth="4.6"
            strokeLinejoin="round"
          />

          {/* Dark recessed slot well behind the sliding card */}
          <rect
            x="35"
            y="60"
            width="66"
            height="19"
            rx="4"
            fill="#1F1B16"
          />

          {/* Sliding index card clipped to the slot's inner pocket lip */}
          <g clipPath={`url(#slot-clip-${uid})`}>
            <motion.g
              initial={
                shouldAnimate
                  ? { y: -42, rotate: -4, opacity: 0 }
                  : { y: 0, rotate: 0, opacity: 1 }
              }
              animate={{ y: 0, rotate: 0, opacity: 1 }}
              transition={
                shouldAnimate
                  ? {
                      y: {
                        duration: 0.62,
                        delay: 0.14,
                        ease: [0.18, 0.9, 0.25, 1.06],
                      },
                      rotate: {
                        duration: 0.55,
                        delay: 0.14,
                        ease: [0.22, 1, 0.36, 1],
                      },
                      opacity: {
                        duration: 0.18,
                        delay: 0.12,
                        ease: 'easeOut',
                      },
                    }
                  : { duration: 0 }
              }
              style={{ transformOrigin: '68px 46px' }}
              onAnimationComplete={onAnimationComplete}
            >
              {/* Card cream body */}
              <rect
                x="44"
                y="21"
                width="48"
                height="58"
                rx="6"
                fill="#FBF8F2"
                stroke="#1F1B16"
                strokeWidth="4.2"
                strokeLinejoin="round"
              />

              {/* Burnt-orange header tab bar */}
              <path
                d="M44 27C44 23.6863 46.6863 21 50 21H86C89.3137 21 92 23.6863 92 27V32H44V27Z"
                fill="#C2501E"
                stroke="#1F1B16"
                strokeWidth="4.2"
                strokeLinejoin="round"
              />

              {/* Three horizontal burnt-orange prompt lines */}
              <line
                x1="52.5"
                y1="44"
                x2="78"
                y2="44"
                stroke="#C2501E"
                strokeWidth="3.6"
                strokeLinecap="round"
              />
              <line
                x1="52.5"
                y1="54.5"
                x2="83.5"
                y2="54.5"
                stroke="#C2501E"
                strokeWidth="3.6"
                strokeLinecap="round"
              />
              <line
                x1="52.5"
                y1="65"
                x2="80"
                y2="65"
                stroke="#C2501E"
                strokeWidth="3.6"
                strokeLinecap="round"
              />
            </motion.g>
          </g>

          {/* Crisp front slot pocket bottom rim so card clearly tucks behind */}
          <path
            d="M35 74.5H101V76.5C101 78.7091 99.2091 80.5 97 80.5H39C36.7909 80.5 35 78.7091 35 76.5V74.5Z"
            fill="#1F1B16"
          />

          {/* Six spiral binding holes + wire loops on the left edge */}
          {ringYs.map((cy) => (
            <g key={cy}>
              {/* Outer dark-mode contrast halo behind wire tip */}
              <line
                x1="9"
                y1={cy}
                x2="23"
                y2={cy}
                stroke="var(--logo-frame-ring)"
                strokeWidth="6.4"
                strokeLinecap="round"
              />
              {/* Wire loop */}
              <line
                x1="9"
                y1={cy}
                x2="29"
                y2={cy}
                stroke="#1F1B16"
                strokeWidth="4.4"
                strokeLinecap="round"
              />
              {/* Punch hole inside cover */}
              <circle cx="30.5" cy={cy} r="3.6" fill="#1F1B16" />
            </g>
          ))}
        </motion.g>
      </svg>

      {showWordmark && (
        <motion.span
          className={`font-serif font-extrabold tracking-[-0.03em] leading-none text-ink ${preset.text}`}
          style={{ fontVariationSettings: '"opsz" 72, "SOFT" 40' }}
          initial={shouldAnimate ? { opacity: 0, x: -10 } : { opacity: 1, x: 0 }}
          animate={{ opacity: 1, x: 0 }}
          transition={
            shouldAnimate
              ? { duration: 0.42, delay: 0.48, ease: [0.22, 1, 0.36, 1] }
              : { duration: 0 }
          }
        >
          Slotbook
        </motion.span>
      )}
    </span>
  );
}
