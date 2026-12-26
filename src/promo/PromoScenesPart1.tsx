import { AnimatePresence, motion } from 'framer-motion';
import { FileText, MessageSquare, StickyNote, X } from 'lucide-react';
import { CollectionCard } from '../components/CollectionCard';
import { HighlightedPrompt } from '../components/HighlightedPrompt';
import { SlotbookLogo } from '../components/SlotbookLogo';
import { extractSlots } from '../utils/slots';
import {
  HOOK_CLUTTER_ITEMS,
  PROMO_COLLECTIONS,
  PROMO_CONFIG,
  PROMO_TEMPLATE_TEXT,
  PROMO_TEMPLATE_TITLE,
  typeSlice,
} from './promoConfig';
import { PromoCaption } from './PromoCaption';
import { PromoCursor } from './PromoCursor';

interface SceneProps {
  elapsed: number;
}

const noop = () => {};

/** Scene 1 — Hook (0–4s): Chaotic notes, chats, and docs piling up. */
export function HookScene({ elapsed }: SceneProps) {
  const { secondLineAt, pileStartAt, pileIntervalMs, sweepWarningAt } =
    PROMO_CONFIG.beats.hook;
  const showSecondLine = elapsed >= secondLineAt;
  const isSweepingOut = elapsed >= sweepWarningAt;

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#F5F0E8]">
      {/* Subtle tilted ruled notebook lines backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[240px] bottom-[240px] opacity-35"
        style={{
          backgroundImage:
            'repeating-linear-gradient(to bottom, transparent 0px, transparent 58px, #D9D0C1 58px, #D9D0C1 60px)',
        }}
      />

      {/* Huge top hook headline */}
      <div className="absolute inset-x-0 top-[100px] z-30 flex flex-col items-center px-[72px] text-center">
        <motion.h1
          initial={{ opacity: 0, y: 26, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="font-serif text-[74px] font-extrabold leading-[1.02] tracking-[-0.035em] text-[#1F1B16]"
          style={{ fontVariationSettings: '"opsz" 96' }}
        >
          Making AI content?
        </motion.h1>

        <AnimatePresence>
          {showSecondLine && (
            <motion.div
              initial={{ opacity: 0, y: 24, rotate: -2, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, rotate: -1.5, scale: 1 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 inline-block rounded-[10px] border-[3px] border-[#1F1B16] bg-[#C2501E] px-8 py-3 shadow-[7px_7px_0_0_#1F1B16]"
            >
              <span
                className="font-serif text-[54px] font-extrabold leading-[1.05] tracking-[-0.025em] text-[#FBF8F2]"
                style={{ fontVariationSettings: '"opsz" 72' }}
              >
                Where are all your prompts?
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Clutter pile of chaotic sources */}
      <div className="absolute inset-0 flex items-center justify-center pt-[210px]">
        {HOOK_CLUTTER_ITEMS.map((item, idx) => {
          const appearAt = pileStartAt + idx * pileIntervalMs;
          const visible = elapsed >= appearAt;
          if (!visible) return null;

          const Icon =
            idx % 3 === 0 ? StickyNote : idx % 3 === 1 ? MessageSquare : FileText;

          return (
            <motion.div
              key={item.id}
              className="absolute w-[440px] rounded-[12px] border-[2.5px] border-[#1F1B16] bg-[#FBF8F2] p-6 shadow-[7px_7px_0_0_#1F1B16]"
              initial={{
                opacity: 0,
                x: item.x + (idx % 2 === 0 ? -180 : 180),
                y: item.y - 160,
                rotate: item.rotate * 2.1,
                scale: 0.86,
              }}
              animate={
                isSweepingOut
                  ? {
                      opacity: 0,
                      x: item.x + (idx % 2 === 0 ? -900 : 900),
                      y: item.y - 260,
                      rotate: item.rotate * 3.5,
                      scale: 0.88,
                    }
                  : {
                      opacity: 1,
                      x: item.x,
                      y: item.y,
                      rotate: item.rotate,
                      scale: 1,
                    }
              }
              transition={
                isSweepingOut
                  ? {
                      duration: 0.34,
                      delay: idx * 0.03,
                      ease: [0.55, 0, 1, 0.45],
                    }
                  : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
              }
              style={{ zIndex: idx + 1 }}
            >
              <div className="mb-3 flex items-center justify-between gap-2 border-b-[2px] border-[#D9D0C1] pb-2.5">
                <div className="flex items-center gap-2.5">
                  <span
                    className="flex h-7 w-7 items-center justify-center rounded-[5px] border-[1.5px] border-[#1F1B16] text-[#FBF8F2]"
                    style={{ backgroundColor: item.tagColor }}
                  >
                    <Icon className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </span>
                  <span className="font-mono text-[17px] font-semibold uppercase tracking-[0.06em] text-[#6B645A]">
                    {item.source}
                  </span>
                </div>
                <span className="font-mono text-[15px] text-[#6B645A]">•••</span>
              </div>
              <p className="font-serif text-[28px] font-bold leading-snug text-[#1F1B16]">
                {item.title}
              </p>
              <p className="mt-2 font-mono text-[19px] leading-snug text-[#6B645A]">
                {item.snippet}
              </p>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

/** Scene 2 — Reveal (4–7s): Clean sweep, animated SVG logo lands. */
export function RevealScene({ elapsed }: SceneProps) {
  const { captionAt, sublineAt } = PROMO_CONFIG.beats.reveal;

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[#F5F0E8] px-[80px]">
      {/* Subtle fast horizontal sweep lines exiting on arrival */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        initial={{ x: 0, opacity: 1 }}
        animate={{ x: 1120, opacity: 0 }}
        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="absolute top-[300px] left-[40px] h-[14px] w-[520px] rounded-full bg-[#1F1B16]/15" />
        <div className="absolute top-[640px] left-[220px] h-[10px] w-[620px] rounded-full bg-[#C2501E]/25" />
        <div className="absolute top-[940px] left-[120px] h-[16px] w-[480px] rounded-full bg-[#1F1B16]/12" />
      </motion.div>

      {/* Scaled-up hero Slotbook SVG logo (card slides straight into the slot) */}
      <motion.div
        initial={{ scale: 0.86, opacity: 0, y: 20 }}
        animate={{ scale: 1.48, opacity: 1, y: 0 }}
        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
        className="flex items-center justify-center"
      >
        <SlotbookLogo size="xl" animate />
      </motion.div>

      {elapsed >= captionAt && (
        <motion.h2
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="mt-[104px] text-center font-serif text-[64px] font-extrabold leading-[1.06] tracking-[-0.03em] text-[#1F1B16]"
          style={{ fontVariationSettings: '"opsz" 84' }}
        >
          Your prompts,
          <br />
          <span className="text-[#C2501E]">in one place.</span>
        </motion.h2>
      )}

      {elapsed >= sublineAt && (
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="mt-5 font-mono text-[24px] uppercase tracking-[0.14em] text-[#6B645A]"
        >
          Slots in. Prompts out.
        </motion.p>
      )}
    </div>
  );
}

/** Scene 3 — Collections (7–12s): Real CollectionCard folder grid pops in. */
export function CollectionsScene({ elapsed }: SceneProps) {
  const {
    cardStartAt,
    cardIntervalMs,
    cursorMoveAt,
    cursorHoverCardAt,
    cursorClickAt,
    zoomInAt,
  } = PROMO_CONFIG.beats.collections;

  const zooming = elapsed >= zoomInAt;
  const clicking = elapsed >= cursorClickAt && elapsed < cursorClickAt + 240;

  let cursorX = 860;
  let cursorY = 1040;
  if (elapsed >= cursorMoveAt && elapsed < cursorHoverCardAt) {
    cursorX = 560;
    cursorY = 740;
  } else if (elapsed >= cursorHoverCardAt) {
    cursorX = 325;
    cursorY = 475;
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#F5F0E8]">
      {/* Camera wrapper punches in toward Storytelling folder on click */}
      <motion.div
        className="flex h-full w-full flex-col px-[68px] pt-[74px]"
        animate={
          zooming
            ? { scale: 1.16, x: 76, y: 68 }
            : { scale: 1, x: 0, y: 0 }
        }
        transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformOrigin: '280px 440px' }}
      >
        {/* Authentic Slotbook app frame header */}
        <div className="mb-10 flex items-center justify-between border-b-[2px] border-[#D9D0C1] pb-6">
          <div style={{ transform: 'scale(1.18)', transformOrigin: 'left center' }}>
            <SlotbookLogo size="sm" />
          </div>
          <span className="rounded-[8px] border-[2px] border-[#1F1B16] bg-[#C2501E] px-5 py-2.5 font-sans text-[20px] font-bold text-[#FBF8F2] shadow-[4px_4px_0_0_#1F1B16]">
            + New collection
          </span>
        </div>

        <h2
          className="mb-8 font-serif text-[52px] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#1F1B16]"
          style={{ fontVariationSettings: '"opsz" 72' }}
        >
          Collections
        </h2>

        {/* Real CollectionCard components scaled up for 1080×1350 legibility */}
        <div className="grid grid-cols-2 gap-x-9 gap-y-10">
          {PROMO_COLLECTIONS.map((entry, idx) => {
            const appearAt = cardStartAt + idx * cardIntervalMs;
            const visible = elapsed >= appearAt;
            const isHovered = idx === 0 && elapsed >= cursorHoverCardAt;

            return (
              <motion.div
                key={entry.collection.id}
                initial={{ opacity: 0, y: 34, scale: 0.9 }}
                animate={
                  visible
                    ? {
                        opacity: 1,
                        y: isHovered ? -10 : 0,
                        scale: isHovered ? 1.03 : 1,
                      }
                    : { opacity: 0, y: 34, scale: 0.9 }
                }
                transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                className="origin-top-left"
                style={{ pointerEvents: 'none' }}
              >
                <div style={{ zoom: 1.16 }}>
                  <CollectionCard
                    collection={entry.collection}
                    promptCount={entry.promptCount}
                    lastUsedAt={entry.lastUsedAt}
                    onOpen={noop}
                    onEdit={noop}
                    onDelete={noop}
                  />
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      <PromoCursor
        x={cursorX}
        y={cursorY}
        visible={elapsed >= cursorMoveAt}
        clicking={clicking}
      />

      <PromoCaption
        kicker="Organize every niche"
        text="One folder for every channel or series."
        tone="ink"
      />
    </div>
  );
}

/** Scene 4 — Add a prompt (12–17s): Real editor styling typing {{topic}}, {{character}}, {{scene}}. */
export function AddPromptScene({ elapsed }: SceneProps) {
  const {
    titleTypeStart,
    titleTypeEnd,
    textTypeStart,
    textTypeEnd,
    previewZoomAt,
    saveClickAt,
  } = PROMO_CONFIG.beats.addPrompt;

  const typedTitle = typeSlice(
    PROMO_TEMPLATE_TITLE,
    elapsed,
    titleTypeStart,
    titleTypeEnd,
  );
  const typedText = typeSlice(
    PROMO_TEMPLATE_TEXT,
    elapsed,
    textTypeStart,
    textTypeEnd,
  );
  const detectedSlots = extractSlots(typedText);
  const zoomPreview = elapsed >= previewZoomAt;
  const clickingSave = elapsed >= saveClickAt && elapsed < saveClickAt + 240;

  let cursorX = 880;
  let cursorY = 1040;
  if (elapsed >= textTypeStart && elapsed < saveClickAt - 350) {
    cursorX = 760;
    cursorY = 560;
  } else if (elapsed >= saveClickAt - 350) {
    cursorX = 835;
    cursorY = 935;
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#F5F0E8]">
      <motion.div
        className="flex h-full w-full flex-col items-center justify-center px-[66px] pb-[180px] pt-[70px]"
        animate={
          zoomPreview
            ? { scale: 1.11, y: -38 }
            : { scale: 1, y: 0 }
        }
        transition={{ duration: 0.46, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformOrigin: '540px 680px' }}
      >
        {/* Reconstructed real PromptEditorDialog shell */}
        <motion.div
          initial={{ opacity: 0, y: 28, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="w-full overflow-hidden rounded-[14px] border-[2.5px] border-[#1F1B16] bg-[#FBF8F2] shadow-[10px_10px_0_0_#1F1B16]"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b-[2px] border-[#D9D0C1] px-8 py-6">
            <h2 className="font-serif text-[36px] font-bold text-[#1F1B16]">
              New prompt
            </h2>
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] border border-[#D9D0C1] text-[#6B645A]">
              <X className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
            </span>
          </div>

          <div className="space-y-6 px-8 py-7">
            {/* Title */}
            <div>
              <span className="mb-2 block font-sans text-[17px] font-semibold uppercase tracking-[0.06em] text-[#6B645A]">
                Title
              </span>
              <div className="min-h-[60px] rounded-[8px] border-[2px] border-[#D9D0C1] bg-[#FBF8F2] px-5 py-3.5 text-[26px] font-medium text-[#1F1B16]">
                {typedTitle}
                {elapsed >= titleTypeStart && elapsed < textTypeStart && (
                  <span className="ml-0.5 inline-block h-[28px] w-[3px] bg-[#C2501E] align-middle" />
                )}
              </div>
            </div>

            {/* Textarea */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="font-sans text-[17px] font-semibold uppercase tracking-[0.06em] text-[#6B645A]">
                  Prompt text
                </span>
                <span className="rounded-[6px] border-[1.5px] border-[#D9D0C1] bg-[#F5F0E8] px-3 py-1 font-mono text-[17px] text-[#1F1B16]">
                  + Insert {'{{slot}}'}
                </span>
              </div>
              <div className="min-h-[168px] rounded-[8px] border-[2px] border-[#1F1B16] bg-[#FBF8F2] px-5 py-4 font-mono text-[23px] leading-[1.55] text-[#1F1B16]">
                {typedText}
                {elapsed >= textTypeStart && elapsed < textTypeEnd + 300 && (
                  <span className="ml-0.5 inline-block h-[26px] w-[3px] bg-[#C2501E] align-middle" />
                )}
              </div>
            </div>

            {/* Real HighlightedPrompt slot preview */}
            <div className="rounded-[10px] border-[2px] border-[#D9D0C1] bg-[#F5F0E8] p-5">
              <div className="mb-2 flex items-center justify-between">
                <span className="font-mono text-[16px] font-semibold uppercase tracking-[0.08em] text-[#6B645A]">
                  Slot preview
                </span>
                <span className="font-mono text-[17px] font-bold text-[#C2501E]">
                  {detectedSlots.length}{' '}
                  {detectedSlots.length === 1 ? 'slot' : 'slots'}
                </span>
              </div>
              <div className="origin-top-left" style={{ zoom: 1.38 }}>
                <HighlightedPrompt
                  text={
                    typedText ||
                    'Type {{topic}}, {{character}}, or {{scene}}...'
                  }
                />
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-4 border-t-[2px] border-[#D9D0C1] bg-[#F5F0E8]/70 px-8 py-5">
            <span className="rounded-[8px] border-[2px] border-[#D9D0C1] bg-[#FBF8F2] px-6 py-2.5 text-[22px] font-medium text-[#1F1B16] shadow-[3px_3px_0_0_#1F1B16]">
              Cancel
            </span>
            <motion.span
              animate={clickingSave ? { scale: 0.94, y: 2 } : { scale: 1, y: 0 }}
              transition={{ duration: 0.12 }}
              className="rounded-[8px] border-[2px] border-[#1F1B16] bg-[#C2501E] px-7 py-2.5 text-[22px] font-bold text-[#FBF8F2] shadow-[4px_4px_0_0_#1F1B16]"
            >
              Add prompt
            </motion.span>
          </div>
        </motion.div>
      </motion.div>

      <PromoCursor
        x={cursorX}
        y={cursorY}
        visible={elapsed >= textTypeStart}
        clicking={clickingSave}
      />

      <PromoCaption
        kicker="Reusable templates"
        text="Write it once. Wrap what changes in {{slots}}."
        tone="ink"
      />
    </div>
  );
}
