import type { Collection, Folder, Prompt, SlotValueRecord } from '../types';

export const DEMO_COLLECTION_ID = 'col_demo_series';
export const DEMO_FOLDER_SCENES_ID = 'fld_demo_scenes';
export const DEMO_FOLDER_OUTFITS_ID = 'fld_demo_outfits';
export const DEMO_PROMPT_ID = 'prm_demo_mirror';

export const DEMO_SLOT_KEYS = ['outfit', 'lighting'];

export function createDemoLibrary(now = Date.now()): {
  collections: Collection[];
  folders: Folder[];
  prompts: Prompt[];
  slotValues: Record<string, SlotValueRecord>;
} {
  return {
    collections: [
      {
        id: DEMO_COLLECTION_ID,
        name: 'Mirror Series (Demo)',
        emoji: '🎬',
        color: 'green',
        description:
          'Sample collection so you can try swapping slots and copying. Edit or remove anytime.',
        createdAt: now,
      },
    ],
    folders: [
      {
        id: DEMO_FOLDER_SCENES_ID,
        collectionId: DEMO_COLLECTION_ID,
        name: 'Scenes',
        order: 0,
      },
      {
        id: DEMO_FOLDER_OUTFITS_ID,
        collectionId: DEMO_COLLECTION_ID,
        name: 'Outfits',
        order: 1,
      },
    ],
    prompts: [
      {
        id: DEMO_PROMPT_ID,
        collectionId: DEMO_COLLECTION_ID,
        folderId: DEMO_FOLDER_SCENES_ID,
        title: 'Mirror selfie outfit check',
        text: 'Handheld vertical 9:16 video in front of a brass bedroom mirror, wearing {{outfit}}. Soft {{lighting}} coming from the window on the left. Quick smirk, slight turn to show the back detail, natural skin texture, light phone lens grain.',
        tags: ['demo', 'mirror', 'vertical'],
        notes:
          'Click "Fill & copy" below to swap the outfit or lighting, then hit Copy.',
        isFavorite: true,
        workedWell: true,
        lastUsedAt: now,
        createdAt: now,
        updatedAt: now,
        versions: [],
      },
    ],
    slotValues: {
      outfit: {
        key: 'outfit',
        label: 'outfit',
        lastValue: 'oversized sage linen shirt and vintage straight-leg jeans',
        lastUsedAt: now,
        favorites: [
          'oversized sage linen shirt and vintage straight-leg jeans',
          'cropped espresso ribbed tank with cream cargo trousers',
        ],
        recents: ['oversized sage linen shirt and vintage straight-leg jeans'],
      },
      lighting: {
        key: 'lighting',
        label: 'lighting',
        lastValue: 'golden-hour sunlight',
        lastUsedAt: now,
        favorites: ['golden-hour sunlight', 'soft overcast morning light'],
        recents: ['golden-hour sunlight'],
      },
    },
  };
}
