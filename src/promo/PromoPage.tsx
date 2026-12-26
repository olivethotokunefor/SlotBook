import { useCallback, useEffect, useState, type CSSProperties } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { PROMO_CONFIG, getActiveScene } from './promoConfig';
import {
  AddPromptScene,
  CollectionsScene,
  HookScene,
  RevealScene,
} from './PromoScenesPart1';
import {
  BenefitsScene,
  CopyPasteScene,
  EndScene,
  FillPreviewScene,
} from './PromoScenesPart2';

/**
 * Forces warm-paper light palette tokens on the promo stage regardless of OS theme
 * so the rendered 1080×1350 video always matches the exact brand spec.
 */
const PROMO_THEME_VARS: CSSProperties = {
  colorScheme: 'light',
  ['--bg' as string]: '#F5F0E8',
  ['--surface' as string]: '#FBF8F2',
  ['--ink' as string]: '#1F1B16',
  ['--muted' as string]: '#6B645A',
  ['--border' as string]: '#D9D0C1',
  ['--accent' as string]: '#C2501E',
  ['--accent-ink' as string]: '#FBF8F2',
  ['--shadow' as string]: '#1F1B16',
  ['--logo-ink' as string]: '#1F1B16',
  ['--logo-frame-ring' as string]: 'transparent',
  ['--stamp-bg' as string]: '#FBF8F2',
  ['--grain-opacity' as string]: '0.032',
};

export function PromoPage() {
  const [runId, setRunId] = useState(0);
  const [timeMs, setTimeMs] = useState(0);
  const [scale, setScale] = useState(1);

  const restart = useCallback(() => {
    setTimeMs(0);
    setRunId((id) => id + 1);
  }, []);

  // Scale 1080×1350 canvas to fit any browser window cleanly (1:1 at 1080×1350)
  useEffect(() => {
    const computeScale = () => {
      const sx = window.innerWidth / PROMO_CONFIG.width;
      const sy = window.innerHeight / PROMO_CONFIG.height;
      setScale(Math.min(sx, sy));
    };
    computeScale();
    window.addEventListener('resize', computeScale);
    return () => window.removeEventListener('resize', computeScale);
  }, []);

  // Press R to restart from 0ms (no visible controls on screen)
  useEffect(() => {
    document.title = 'Slotbook — Promo';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        restart();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [restart]);

  // Master timeline clock driven by requestAnimationFrame
  useEffect(() => {
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = Math.min(now - start, PROMO_CONFIG.totalDurationMs);
      setTimeMs(elapsed);
      if (elapsed < PROMO_CONFIG.totalDurationMs) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [runId]);

  const { scene, sceneElapsed } = getActiveScene(timeMs);

  return (
    <MotionConfig reducedMotion="never">
      <div className="fixed inset-0 flex items-center justify-center overflow-hidden bg-[#1C1A17]">
        {/* Fixed 1080×1350 (4:5) video frame scaled cleanly to viewport */}
        <div
          style={{
            ...PROMO_THEME_VARS,
            width: PROMO_CONFIG.width,
            height: PROMO_CONFIG.height,
            transform: `scale(${scale})`,
            transformOrigin: 'center center',
            flexShrink: 0,
          }}
          className="relative overflow-hidden bg-[#F5F0E8] text-[#1F1B16]"
        >
          {/* Faint 3% paper grain texture inside the exported frame */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[60] opacity-[0.032]"
            style={{
              backgroundImage:
                'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.85\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\' opacity=\'1\'/%3E%3C/svg%3E")',
              backgroundRepeat: 'repeat',
              backgroundSize: '180px 180px',
            }}
          />

          <AnimatePresence mode="wait">
            <motion.div
              key={`${runId}-${scene}`}
              initial={{ opacity: 0.92, x: scene === 'hook' ? 0 : 28 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0"
            >
              {scene === 'hook' && <HookScene elapsed={sceneElapsed} />}
              {scene === 'reveal' && <RevealScene elapsed={sceneElapsed} />}
              {scene === 'collections' && (
                <CollectionsScene elapsed={sceneElapsed} />
              )}
              {scene === 'addPrompt' && <AddPromptScene elapsed={sceneElapsed} />}
              {scene === 'fillPreview' && (
                <FillPreviewScene elapsed={sceneElapsed} />
              )}
              {scene === 'copyPaste' && <CopyPasteScene elapsed={sceneElapsed} />}
              {scene === 'benefits' && <BenefitsScene elapsed={sceneElapsed} />}
              {scene === 'end' && <EndScene elapsed={sceneElapsed} />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </MotionConfig>
  );
}

export default PromoPage;
