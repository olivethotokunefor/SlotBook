import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bookmark, Check, ClipboardPaste, X } from 'lucide-react';
import { CopyButton } from '../components/CopyButton';
import { HighlightedPrompt } from '../components/HighlightedPrompt';
import { SlotbookLogo } from '../components/SlotbookLogo';
import {
  PROMO_CONFIG,
  PROMO_FILLED_STORY_TEXT,
  PROMO_FINANCE_VALUES,
  PROMO_STORY_VALUES,
  PROMO_TEMPLATE_TEXT,
  PROMO_TEMPLATE_TITLE,
  PROMO_URL_LABEL,
} from './promoConfig';
import { PromoCaption } from './PromoCaption';
import { PromoCursor } from './PromoCursor';

interface SceneProps {
  elapsed: number;
}

const BIG_CONFETTI = [
  { x: -110, y: -110, r: -34, c: '#C2501E', size: 18 },
  { x: 105, y: -120, r: 42, c: '#2F5D3A', size: 16 },
  { x: -140, y: -18, r: -52, c: '#B8892B', size: 15 },
  { x: 138, y: -24, r: 28, c: '#1F1B16', size: 18 },
  { x: -58, y: -145, r: 18, c: '#2E4A5C', size: 14 },
  { x: 56, y: -138, r: -26, c: '#8C3B3B', size: 14 },
];

/** Scene 5 — Fill & preview (17–24s): Finance video → Story video using the SAME template. */
export function FillPreviewScene({ elapsed }: SceneProps) {
  const {
    financeTopicAt,
    financeCharacterAt,
    financeSceneAt,
    swapStartAt,
    storyTopicAt,
    storyCharacterAt,
    storySceneAt,
    previewZoomAt,
  } = PROMO_CONFIG.beats.fillPreview;

  const isStoryMode = elapsed >= swapStartAt;

  let topic = '';
  let character = '';
  let scene = '';
  let focusedKey: string | null = null;
  let changedKey: string | null = null;

  if (!isStoryMode) {
    if (elapsed >= financeTopicAt) {
      topic = PROMO_FINANCE_VALUES.topic;
      if (elapsed < financeCharacterAt) {
        focusedKey = 'topic';
        if (elapsed < financeTopicAt + 420) changedKey = 'topic';
      }
    }
    if (elapsed >= financeCharacterAt) {
      character = PROMO_FINANCE_VALUES.character;
      if (elapsed < financeSceneAt) {
        focusedKey = 'character';
        if (elapsed < financeCharacterAt + 420) changedKey = 'character';
      }
    }
    if (elapsed >= financeSceneAt) {
      scene = PROMO_FINANCE_VALUES.scene;
      focusedKey = 'scene';
      if (elapsed < financeSceneAt + 420) changedKey = 'scene';
    }
  } else {
    topic =
      elapsed >= storyTopicAt
        ? PROMO_STORY_VALUES.topic
        : PROMO_FINANCE_VALUES.topic;
    character =
      elapsed >= storyCharacterAt
        ? PROMO_STORY_VALUES.character
        : PROMO_FINANCE_VALUES.character;
    scene =
      elapsed >= storySceneAt
        ? PROMO_STORY_VALUES.scene
        : PROMO_FINANCE_VALUES.scene;

    if (elapsed >= storyTopicAt && elapsed < storyCharacterAt) {
      focusedKey = 'topic';
      if (elapsed < storyTopicAt + 420) changedKey = 'topic';
    } else if (elapsed >= storyCharacterAt && elapsed < storySceneAt) {
      focusedKey = 'character';
      if (elapsed < storyCharacterAt + 420) changedKey = 'character';
    } else if (elapsed >= storySceneAt) {
      focusedKey = 'scene';
      if (elapsed < storySceneAt + 420) changedKey = 'scene';
    }
  }

  const draftValues = { topic, character, scene };
  const zoomPreview = elapsed >= previewZoomAt;

  // Header tint flips flatly between slate (Finance) and deep green (Story)
  const headerHex = isStoryMode ? '#2F5D3A' : '#2E4A5C';
  const badgeLabel = isStoryMode ? 'Story video' : 'Finance video';

  // Cursor targets each slot chip row
  let cursorX = 320;
  let cursorY = 440;
  let clicking = false;
  if (focusedKey === 'topic') {
    cursorX = isStoryMode ? 430 : 280;
    cursorY = 485;
    clicking =
      (elapsed >= financeTopicAt && elapsed < financeTopicAt + 220) ||
      (elapsed >= storyTopicAt && elapsed < storyTopicAt + 220);
  } else if (focusedKey === 'character') {
    cursorX = isStoryMode ? 450 : 290;
    cursorY = 640;
    clicking =
      (elapsed >= financeCharacterAt && elapsed < financeCharacterAt + 220) ||
      (elapsed >= storyCharacterAt && elapsed < storyCharacterAt + 220);
  } else if (focusedKey === 'scene') {
    cursorX = isStoryMode ? 430 : 285;
    cursorY = 795;
    clicking =
      (elapsed >= financeSceneAt && elapsed < financeSceneAt + 220) ||
      (elapsed >= storySceneAt && elapsed < storySceneAt + 220);
  }

  const fields = [
    {
      key: 'topic' as const,
      label: 'topic',
      value: topic,
      chips: [PROMO_FINANCE_VALUES.topic, PROMO_STORY_VALUES.topic],
    },
    {
      key: 'character' as const,
      label: 'character',
      value: character,
      chips: [PROMO_FINANCE_VALUES.character, PROMO_STORY_VALUES.character],
    },
    {
      key: 'scene' as const,
      label: 'scene',
      value: scene,
      chips: [PROMO_FINANCE_VALUES.scene, PROMO_STORY_VALUES.scene],
    },
  ];

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#F5F0E8]">
      <motion.div
        className="flex h-full w-full flex-col items-center justify-center px-[56px] pb-[185px] pt-[74px]"
        animate={
          zoomPreview
            ? { scale: 1.12, x: -72, y: -14 }
            : { scale: 1, x: 0, y: 0 }
        }
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformOrigin: '780px 640px' }}
      >
        {/* Niche indicator chip above dialog */}
        <div className="mb-5 flex w-full items-center justify-between">
          <AnimatePresence mode="wait">
            <motion.span
              key={badgeLabel}
              initial={{ opacity: 0, y: -12, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center gap-2.5 rounded-[8px] border-[2.5px] border-[#1F1B16] px-5 py-2 font-mono text-[22px] font-bold uppercase tracking-[0.08em] text-[#FBF8F2] shadow-[4px_4px_0_0_#1F1B16]"
              style={{ backgroundColor: headerHex }}
            >
              <span>{isStoryMode ? '📖' : '📈'}</span>
              <span>{badgeLabel}</span>
            </motion.span>
          </AnimatePresence>

          <span className="font-mono text-[20px] font-semibold uppercase tracking-[0.08em] text-[#6B645A]">
            Same template
          </span>
        </div>

        {/* Reconstructed real CopyDialog */}
        <motion.div
          initial={{ opacity: 0, y: 26, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="w-full overflow-hidden rounded-[14px] border-[2.5px] border-[#1F1B16] bg-[#FBF8F2] shadow-[10px_10px_0_0_#1F1B16]"
        >
          {/* Header strip */}
          <div
            className="flex items-start justify-between border-b-[2.5px] border-[#1F1B16] px-8 py-5 text-[#FBF8F2] transition-colors duration-300"
            style={{ backgroundColor: headerHex }}
          >
            <div>
              <p className="font-mono text-[16px] uppercase tracking-[0.1em] opacity-85">
                {isStoryMode ? 'Storytelling' : 'Finance'} · Fill slots
              </p>
              <h2 className="mt-0.5 font-serif text-[34px] font-bold leading-tight">
                {PROMO_TEMPLATE_TITLE}
              </h2>
            </div>
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-[6px] border border-[#FBF8F2]/30">
              <X className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
            </span>
          </div>

          {/* Two-column body: slots on left, live preview on right */}
          <div className="grid grid-cols-[1.06fr_0.94fr] gap-7 px-8 py-7">
            <div className="space-y-5">
              {fields.map((field) => {
                const isFocused = focusedKey === field.key;
                return (
                  <div key={field.key} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[19px] font-semibold text-[#1F1B16]">
                        {`{{${field.label}}}`}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-[15px] text-[#6B645A]">
                        <Bookmark
                          className="h-3.5 w-3.5"
                          strokeWidth={1.75}
                          fill={field.value ? '#C2501E' : 'none'}
                          color={field.value ? '#C2501E' : '#6B645A'}
                          aria-hidden="true"
                        />
                        {field.value ? 'Saved' : 'Save'}
                      </span>
                    </div>

                    <div
                      className={`min-h-[50px] rounded-[7px] border-[2px] bg-[#FBF8F2] px-4 py-2.5 text-[20px] font-medium text-[#1F1B16] transition-colors ${
                        isFocused ? 'border-[#C2501E]' : 'border-[#D9D0C1]'
                      }`}
                    >
                      {field.value || (
                        <span className="text-[#6B645A]/60">
                          Enter {field.label}...
                        </span>
                      )}
                    </div>

                    {/* Saved favorite chips */}
                    <div className="flex flex-wrap gap-1.5">
                      {field.chips.map((chip) => {
                        const selected = field.value === chip;
                        return (
                          <span
                            key={chip}
                            className={`rounded-[5px] border-[1.5px] px-2.5 py-1 text-[14px] leading-tight transition-colors ${
                              selected
                                ? 'border-[#1F1B16] bg-[#C2501E] font-semibold text-[#FBF8F2]'
                                : 'border-[#D9D0C1] bg-[#F5F0E8] text-[#6B645A]'
                            }`}
                          >
                            {chip}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Live Preview column using the real HighlightedPrompt */}
            <div className="flex flex-col">
              <div className="mb-2 flex items-center justify-between">
                <span className="font-mono text-[16px] font-semibold uppercase tracking-[0.08em] text-[#6B645A]">
                  Live preview
                </span>
                <span className="font-mono text-[15px] font-semibold text-[#2F5D3A]">
                  {topic && character && scene ? 'Ready' : 'Updating'}
                </span>
              </div>
              <div className="flex-1 rounded-[10px] border-[2px] border-[#D9D0C1] bg-[#F5F0E8] p-5">
                <div style={{ zoom: 1.42 }}>
                  <HighlightedPrompt
                    text={PROMO_TEMPLATE_TEXT}
                    values={draftValues}
                    focusedSlotKey={focusedKey}
                    changedSlotKey={changedKey}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Dialog footer */}
          <div className="flex items-center justify-between border-t-[2px] border-[#D9D0C1] bg-[#F5F0E8]/70 px-8 py-4">
            <span className="font-mono text-[16px] text-[#6B645A]">
              Tip: Ctrl/⌘ + Enter copies fast
            </span>
            <span className="rounded-[7px] border-[2px] border-[#1F1B16] bg-[#C2501E] px-6 py-2 text-[20px] font-bold text-[#FBF8F2] shadow-[3px_3px_0_0_#1F1B16]">
              Copy prompt
            </span>
          </div>
        </motion.div>
      </motion.div>

      <PromoCursor
        x={cursorX}
        y={cursorY}
        visible={elapsed >= financeTopicAt - 200 && !zoomPreview}
        clicking={clicking}
      />

      <PromoCaption
        kicker={isStoryMode ? 'Swapped live' : 'Fill & preview'}
        text={
          isStoryMode
            ? 'Same template. Whole new video.'
            : 'Click saved chips. Watch it update live.'
        }
        tone={isStoryMode ? 'accent' : 'ink'}
      />
    </div>
  );
}

/** Scene 6 — Copy & paste (24–27s): Press real CopyButton, confetti, paste into video tool mockup. */
export function CopyPasteScene({ elapsed }: SceneProps) {
  const { cursorClickCopyAt, confettiAt, wipeToToolAt, pasteAt, generateClickAt } =
    PROMO_CONFIG.beats.copyPaste;

  const copyBtnWrapRef = useRef<HTMLDivElement | null>(null);
  const firedClickRef = useRef(false);

  // Trigger the real CopyButton's click animation at exact config timestamp
  useEffect(() => {
    if (elapsed >= cursorClickCopyAt && !firedClickRef.current) {
      firedClickRef.current = true;
      const btn = copyBtnWrapRef.current?.querySelector('button');
      btn?.click();
    }
    if (elapsed < cursorClickCopyAt) {
      firedClickRef.current = false;
    }
  }, [elapsed, cursorClickCopyAt]);

  const showTool = elapsed >= wipeToToolAt;
  const pasted = elapsed >= pasteAt;
  const clickingCopy = elapsed >= cursorClickCopyAt && elapsed < cursorClickCopyAt + 220;
  const clickingGenerate = elapsed >= generateClickAt && elapsed < generateClickAt + 220;

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#F5F0E8]">
      <AnimatePresence mode="wait">
        {!showTool ? (
          <motion.div
            key="copy-zoom"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, y: -120 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="flex h-full w-full flex-col items-center justify-center pb-[120px]"
          >
            <div className="relative flex flex-col items-center">
              {/* Oversized solid square confetti burst matching the brand */}
              <AnimatePresence>
                {elapsed >= confettiAt &&
                  BIG_CONFETTI.map((sq, idx) => (
                    <motion.span
                      key={idx}
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1/2 left-1/2 rounded-[2px] border border-[#1F1B16]"
                      style={{
                        width: sq.size,
                        height: sq.size,
                        backgroundColor: sq.c,
                        marginLeft: -sq.size / 2,
                        marginTop: -sq.size / 2,
                      }}
                      initial={{ x: 0, y: 0, rotate: 0, opacity: 1, scale: 0.5 }}
                      animate={{
                        x: sq.x * 1.45,
                        y: sq.y * 1.35,
                        rotate: sq.r,
                        opacity: 0,
                        scale: 1.05,
                      }}
                      transition={{ duration: 0.58, ease: [0.22, 1, 0.36, 1] }}
                    />
                  ))}
              </AnimatePresence>

              {/* Real CopyButton scaled up for tight camera punch-in */}
              <div
                ref={copyBtnWrapRef}
                style={{ transform: 'scale(2.15)' }}
                className="origin-center"
              >
                <CopyButton
                  label="Copy prompt"
                  confettiColor="#2F5D3A"
                  onCopy={() => {}}
                />
              </div>

              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{
                  opacity: elapsed >= confettiAt ? 1 : 0,
                  y: elapsed >= confettiAt ? 0 : 12,
                }}
                transition={{ duration: 0.22 }}
                className="mt-[92px] font-mono text-[24px] font-semibold uppercase tracking-[0.1em] text-[#2F5D3A]"
              >
                Copied to clipboard
              </motion.p>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="paste-tool"
            initial={{ opacity: 0, y: 180 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="flex h-full w-full flex-col items-center justify-center px-[76px] pb-[160px]"
          >
            {/* Flat generic AI video tool window mockup (no brand logos or sparkles) */}
            <div className="w-full overflow-hidden rounded-[14px] border-[2.5px] border-[#1F1B16] bg-[#FBF8F2] shadow-[10px_10px_0_0_#1F1B16]">
              {/* Window chrome bar */}
              <div className="flex items-center justify-between border-b-[2px] border-[#1F1B16] bg-[#1F1B16] px-6 py-4 text-[#FBF8F2]">
                <div className="flex items-center gap-2.5">
                  <span className="h-3.5 w-3.5 rounded-full bg-[#C2501E]" />
                  <span className="h-3.5 w-3.5 rounded-full bg-[#B8892B]" />
                  <span className="h-3.5 w-3.5 rounded-full bg-[#2F5D3A]" />
                </div>
                <span className="font-mono text-[18px] uppercase tracking-[0.1em] text-[#EFE9DD]">
                  Video generator
                </span>
                <span className="font-mono text-[16px] text-[#A39B8D]">9:16</span>
              </div>

              <div className="space-y-6 p-8">
                <div className="flex items-center justify-between">
                  <span className="font-sans text-[20px] font-semibold uppercase tracking-[0.06em] text-[#6B645A]">
                    Prompt
                  </span>
                  {pasted && (
                    <motion.span
                      initial={{ opacity: 0, scale: 0.85 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="inline-flex items-center gap-1.5 rounded-[5px] border-[1.5px] border-[#1F1B16] bg-[#F5F0E8] px-3 py-1 font-mono text-[16px] font-semibold text-[#1F1B16]"
                    >
                      <ClipboardPaste className="h-4 w-4 text-[#C2501E]" strokeWidth={2} />
                      Pasted ⌘V
                    </motion.span>
                  )}
                </div>

                <div className="min-h-[210px] rounded-[10px] border-[2px] border-[#1F1B16] bg-[#F5F0E8] p-6 font-mono text-[24px] leading-[1.6] text-[#1F1B16]">
                  <AnimatePresence>
                    {pasted ? (
                      <motion.span
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.18 }}
                      >
                        {PROMO_FILLED_STORY_TEXT}
                      </motion.span>
                    ) : (
                      <span className="text-[#6B645A]/60">Paste your prompt here...</span>
                    )}
                  </AnimatePresence>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <span className="font-mono text-[18px] text-[#6B645A]">
                    Model · Duration · Aspect
                  </span>
                  <motion.span
                    animate={
                      clickingGenerate
                        ? { scale: 0.94, y: 2 }
                        : { scale: 1, y: 0 }
                    }
                    className={`inline-flex items-center gap-2 rounded-[8px] border-[2px] border-[#1F1B16] px-7 py-3 text-[23px] font-bold shadow-[4px_4px_0_0_#1F1B16] ${
                      elapsed >= generateClickAt
                        ? 'bg-[#2F5D3A] text-[#FBF8F2]'
                        : 'bg-[#1F1B16] text-[#FBF8F2]'
                    }`}
                  >
                    {elapsed >= generateClickAt && (
                      <Check className="h-6 w-6" strokeWidth={2.5} aria-hidden="true" />
                    )}
                    <span>{elapsed >= generateClickAt ? 'Queued' : 'Generate'}</span>
                  </motion.span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <PromoCursor
        x={showTool ? (elapsed >= generateClickAt - 260 ? 845 : 420) : 570}
        y={showTool ? (elapsed >= generateClickAt - 260 ? 835 : 590) : 635}
        visible
        clicking={clickingCopy || clickingGenerate}
      />

      <PromoCaption
        kicker="Ready to generate"
        text="One click. Paste straight into your video tool."
        tone="ink"
      />
    </div>
  );
}

/** Scene 7 — Why it helps (27–32s): Kinetic one-line-at-a-time editorial cuts. */
export function BenefitsScene({ elapsed }: SceneProps) {
  const { line1, line2, line3 } = PROMO_CONFIG.beats.benefits;

  let active: { readonly start: number; readonly end: number; readonly number: string; readonly text: string } = line1;
  if (elapsed >= line3.start) active = line3;
  else if (elapsed >= line2.start) active = line2;

  const isWorkedSlide = active.number === '02';

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[#1F1B16] px-[84px] text-center">
      {/* Accent edge strip */}
      <div
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-[18px] bg-[#C2501E]"
      />

      <AnimatePresence mode="wait">
        <motion.div
          key={active.number}
          initial={{ opacity: 0, y: 42, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -36, scale: 1.02 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="relative flex flex-col items-center"
        >
          <span className="mb-8 inline-block rounded-[8px] border-[2px] border-[#FBF8F2]/25 bg-[#C2501E] px-5 py-1.5 font-mono text-[26px] font-bold tracking-[0.14em] text-[#FBF8F2]">
            {active.number} / 03
          </span>

          <h2
            className="max-w-[880px] font-serif text-[82px] font-extrabold leading-[1.03] tracking-[-0.035em] text-[#F5F0E8]"
            style={{ fontVariationSettings: '"opsz" 96' }}
          >
            {active.text}
          </h2>

          {isWorkedSlide && (
            <motion.span
              initial={{ opacity: 0, scale: 1.8, rotate: -18 }}
              animate={{ opacity: 1, scale: 1, rotate: -6 }}
              transition={{ duration: 0.22, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="mt-12 inline-block rounded-[8px] border-[3px] border-[#E0703A] bg-[#1F1B16] px-6 py-2.5 font-mono text-[30px] font-bold uppercase tracking-[0.16em] text-[#E0703A]"
            >
              worked
            </motion.span>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Bottom progress bars */}
      <div className="absolute bottom-[90px] flex items-center gap-4">
        {[line1, line2, line3].map((item) => {
          const done = item.number === active.number;
          return (
            <span
              key={item.number}
              className={`h-2.5 rounded-full transition-all duration-200 ${
                done ? 'w-20 bg-[#C2501E]' : 'w-8 bg-[#F5F0E8]/25'
              }`}
            />
          );
        })}
      </div>
    </div>
  );
}

/** Scene 8 — End card (32–35s): Animated logo, CTA, live URL. */
export function EndScene({ elapsed }: SceneProps) {
  const { headlineAt, urlAt } = PROMO_CONFIG.beats.end;

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[#F5F0E8] px-[80px] text-center">
      {/* Printed corner registration ticks */}
      <span aria-hidden="true" className="absolute top-[56px] left-[56px] h-10 w-10 border-t-[3px] border-l-[3px] border-[#1F1B16]/35" />
      <span aria-hidden="true" className="absolute top-[56px] right-[56px] h-10 w-10 border-t-[3px] border-r-[3px] border-[#1F1B16]/35" />
      <span aria-hidden="true" className="absolute bottom-[56px] left-[56px] h-10 w-10 border-b-[3px] border-l-[3px] border-[#1F1B16]/35" />
      <span aria-hidden="true" className="absolute bottom-[56px] right-[56px] h-10 w-10 border-b-[3px] border-r-[3px] border-[#1F1B16]/35" />

      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 18 }}
        animate={{ scale: 1.48, opacity: 1, y: 0 }}
        transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
      >
        <SlotbookLogo size="xl" animate />
      </motion.div>

      {elapsed >= headlineAt && (
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="mt-[100px] font-serif text-[58px] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#1F1B16]"
          style={{ fontVariationSettings: '"opsz" 84' }}
        >
          Built for AI creators.
          <br />
          <span className="text-[#C2501E]">Try Slotbook</span>
        </motion.h2>
      )}

      {elapsed >= urlAt && (
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="mt-10 inline-flex items-center rounded-[10px] border-[3px] border-[#1F1B16] bg-[#FBF8F2] px-8 py-4 shadow-[7px_7px_0_0_#C2501E]"
        >
          <span className="font-mono text-[32px] font-semibold tracking-[-0.01em] text-[#1F1B16]">
            {PROMO_URL_LABEL}
          </span>
        </motion.div>
      )}
    </div>
  );
}
