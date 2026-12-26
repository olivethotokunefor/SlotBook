import type { Collection, Prompt, SlotValueRecord } from '../types';

/**
 * Single source of truth for the Slotbook /promo video.
 * Adjust any millisecond timestamp here to re-time cuts, cursor clicks, or typing.
 */
export const PROMO_CONFIG = {
  width: 1080,
  height: 1350,
  totalDurationMs: 35_000,

  palette: {
    bg: '#F5F0E8',
    surface: '#FBF8F2',
    ink: '#1F1B16',
    muted: '#6B645A',
    border: '#D9D0C1',
    accent: '#C2501E',
    accentInk: '#FBF8F2',
  },

  scenes: {
    hook: { start: 0, end: 4_000 },
    reveal: { start: 4_000, end: 7_000 },
    collections: { start: 7_000, end: 12_000 },
    addPrompt: { start: 12_000, end: 17_000 },
    fillPreview: { start: 17_000, end: 24_000 },
    copyPaste: { start: 24_000, end: 27_000 },
    benefits: { start: 27_000, end: 32_000 },
    end: { start: 32_000, end: 35_000 },
  },

  /** Sub-beat timestamps relative to the start of each scene (ms). */
  beats: {
    hook: {
      secondLineAt: 1_150,
      pileStartAt: 450,
      pileIntervalMs: 340,
      sweepWarningAt: 3_650,
    },
    reveal: {
      captionAt: 850,
      sublineAt: 1_300,
    },
    collections: {
      cardStartAt: 220,
      cardIntervalMs: 220,
      cursorMoveAt: 1_750,
      cursorHoverCardAt: 2_650,
      cursorClickAt: 3_400,
      zoomInAt: 3_350,
    },
    addPrompt: {
      titleTypeStart: 420,
      titleTypeEnd: 1_150,
      textTypeStart: 1_250,
      textTypeEnd: 3_550,
      previewZoomAt: 3_300,
      saveClickAt: 4_300,
    },
    fillPreview: {
      financeFillStart: 450,
      financeTopicAt: 650,
      financeCharacterAt: 1_450,
      financeSceneAt: 2_250,
      swapStartAt: 3_550,
      storyTopicAt: 3_950,
      storyCharacterAt: 4_750,
      storySceneAt: 5_550,
      previewZoomAt: 5_900,
    },
    copyPaste: {
      cursorClickCopyAt: 650,
      confettiAt: 700,
      wipeToToolAt: 1_350,
      pasteAt: 1_900,
      generateClickAt: 2_480,
    },
    benefits: {
      line1: { start: 0, end: 1_660, number: '01', text: 'No more digging through chats' },
      line2: { start: 1_660, end: 3_330, number: '02', text: 'Reuse what already works' },
      line3: { start: 3_330, end: 5_000, number: '03', text: 'Make your next video faster' },
    },
    end: {
      headlineAt: 650,
      urlAt: 1_150,
    },
  },
} as const;

export type SceneId = keyof typeof PROMO_CONFIG.scenes;

export const PROMO_URL_LABEL = 'slotbook-b70eb.web.app';

/** Chaotic mess cards for Scene 1 (Hook). */
export const HOOK_CLUTTER_ITEMS = [
  {
    id: 'clutter-1',
    source: 'Notes app',
    title: 'video prompt v3 FINAL',
    snippet: 'Make it cinematic… wait where was the lighting part?',
    x: -170,
    y: -140,
    rotate: -9,
    tagColor: '#B8892B',
  },
  {
    id: 'clutter-2',
    source: 'Chat thread',
    title: 'Scroll up 400 messages',
    snippet: 'You: "saving this one so I don’t lose it"',
    x: 165,
    y: -95,
    rotate: 8,
    tagColor: '#2E4A5C',
  },
  {
    id: 'clutter-3',
    source: 'Untitled Doc (2)',
    title: 'Prompts_new_COPY.docx',
    snippet: 'Page 14 of 22 — old hook, ignore top half…',
    x: -135,
    y: 45,
    rotate: -5,
    tagColor: '#8C3B3B',
  },
  {
    id: 'clutter-4',
    source: 'Self DM',
    title: 'Sent to yourself · 3w ago',
    snippet: 'try the fashion mirror one with dark jacket??',
    x: 150,
    y: 85,
    rotate: 6,
    tagColor: '#5C4A3A',
  },
  {
    id: 'clutter-5',
    source: 'Sticky note',
    title: 'Good narrator style!!',
    snippet: 'calm voice, soft window light, keep skin real',
    x: -25,
    y: -20,
    rotate: -3,
    tagColor: '#2F5D3A',
  },
  {
    id: 'clutter-6',
    source: 'Drafts',
    title: 'untitled-prompt-final-final',
    snippet: 'swap the outfit… wait which version worked?',
    x: 40,
    y: 160,
    rotate: 4,
    tagColor: '#C2501E',
  },
] as const;

/** Multi-niche collections for Scene 3 (rendered with the real CollectionCard). */
export const PROMO_COLLECTIONS: Array<{
  collection: Collection;
  promptCount: number;
  lastUsedAt: number;
}> = [
  {
    collection: {
      id: 'promo_storytelling',
      name: 'Storytelling',
      emoji: '📖',
      color: 'green',
      description: 'Short narrative hooks, atmospheric scenes, recurring narrators.',
      createdAt: 1_700_000_000_000,
    },
    promptCount: 14,
    lastUsedAt: Date.now() - 12 * 60_000,
  },
  {
    collection: {
      id: 'promo_finance',
      name: 'Finance',
      emoji: '📈',
      color: 'slate',
      description: 'Clean explainers, money myths, crisp studio setups.',
      createdAt: 1_700_000_010_000,
    },
    promptCount: 9,
    lastUsedAt: Date.now() - 2 * 60 * 60_000,
  },
  {
    collection: {
      id: 'promo_animation',
      name: 'Animation',
      emoji: '🎨',
      color: 'mustard',
      description: 'Stylized shorts, character sheets, consistent camera framing.',
      createdAt: 1_700_000_020_000,
    },
    promptCount: 11,
    lastUsedAt: Date.now() - 6 * 60 * 60_000,
  },
  {
    collection: {
      id: 'promo_fashion',
      name: 'Fashion',
      emoji: '🧥',
      color: 'brick',
      description: 'Lookbooks, outfit swaps, mirror videos with steady lighting.',
      createdAt: 1_700_000_030_000,
    },
    promptCount: 16,
    lastUsedAt: Date.now() - 26 * 60_000,
  },
];

/** Universal prompt template used in Scenes 4, 5, and 6. */
export const PROMO_TEMPLATE_TITLE = 'Vertical explainer hook';
export const PROMO_TEMPLATE_TEXT =
  '9:16 vertical video about {{topic}}, featuring {{character}} inside {{scene}}. Crisp pacing, natural motion, consistent look.';

export const PROMO_TEMPLATE_PROMPT: Prompt = {
  id: 'promo_template_1',
  collectionId: 'promo_finance',
  folderId: 'fld_hooks',
  title: PROMO_TEMPLATE_TITLE,
  text: PROMO_TEMPLATE_TEXT,
  tags: ['vertical', 'hook', 'template'],
  notes: 'Keep pacing crisp — swap topic, character, and scene for any channel.',
  isFavorite: true,
  workedWell: true,
  lastUsedAt: Date.now() - 5 * 60_000,
  createdAt: Date.now() - 10 * 86_400_000,
  updatedAt: Date.now() - 86_400_000,
  versions: [],
};

export const PROMO_FINANCE_VALUES = {
  topic: 'compound interest basics',
  character: 'calm narrator in crisp shirt',
  scene: 'minimal sunlit studio desk',
} as const;

export const PROMO_STORY_VALUES = {
  topic: 'a lost lighthouse keeper',
  character: 'weathered sailor in wool coat',
  scene: 'rain-soaked cliff at dusk',
} as const;

export const PROMO_SLOT_RECORDS: Record<string, SlotValueRecord> = {
  topic: {
    key: 'topic',
    label: 'topic',
    lastValue: PROMO_FINANCE_VALUES.topic,
    lastUsedAt: Date.now(),
    favorites: [PROMO_FINANCE_VALUES.topic, PROMO_STORY_VALUES.topic],
    recents: [],
  },
  character: {
    key: 'character',
    label: 'character',
    lastValue: PROMO_FINANCE_VALUES.character,
    lastUsedAt: Date.now(),
    favorites: [PROMO_FINANCE_VALUES.character, PROMO_STORY_VALUES.character],
    recents: [],
  },
  scene: {
    key: 'scene',
    label: 'scene',
    lastValue: PROMO_FINANCE_VALUES.scene,
    lastUsedAt: Date.now(),
    favorites: [PROMO_FINANCE_VALUES.scene, PROMO_STORY_VALUES.scene],
    recents: [],
  },
};

export const PROMO_FILLED_STORY_TEXT =
  `9:16 vertical video about ${PROMO_STORY_VALUES.topic}, featuring ${PROMO_STORY_VALUES.character} inside ${PROMO_STORY_VALUES.scene}. Crisp pacing, natural motion, consistent look.`;

/** Helper to type out text smoothly between startMs and endMs. */
export function typeSlice(text: string, elapsedMs: number, startMs: number, endMs: number): string {
  if (elapsedMs <= startMs) return '';
  if (elapsedMs >= endMs) return text;
  const progress = (elapsedMs - startMs) / Math.max(1, endMs - startMs);
  return text.slice(0, Math.ceil(progress * text.length));
}

export function getActiveScene(timeMs: number): {
  scene: SceneId;
  sceneElapsed: number;
} {
  const entries = Object.entries(PROMO_CONFIG.scenes) as Array<
    [SceneId, { start: number; end: number }]
  >;
  for (const [id, win] of entries) {
    if (timeMs >= win.start && timeMs < win.end) {
      return { scene: id, sceneElapsed: timeMs - win.start };
    }
  }
  return {
    scene: 'end',
    sceneElapsed: Math.max(0, timeMs - PROMO_CONFIG.scenes.end.start),
  };
}
