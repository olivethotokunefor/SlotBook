export type CollectionColorId =
  | 'orange'
  | 'green'
  | 'mustard'
  | 'brick'
  | 'slate'
  | 'umber';

export interface CollectionColorOption {
  id: CollectionColorId;
  label: string;
  hex: string;
  /** Text color with accessible contrast on top of `hex`. */
  onColor: string;
}

export const COLLECTION_COLORS: CollectionColorOption[] = [
  { id: 'green', label: 'Deep green', hex: '#2F5D3A', onColor: '#FBF8F2' },
  { id: 'slate', label: 'Slate blue', hex: '#2E4A5C', onColor: '#FBF8F2' },
  { id: 'brick', label: 'Brick red', hex: '#8C3B3B', onColor: '#FBF8F2' },
  { id: 'mustard', label: 'Mustard', hex: '#B8892B', onColor: '#1F1B16' },
  { id: 'umber', label: 'Umber', hex: '#5C4A3A', onColor: '#FBF8F2' },
  { id: 'orange', label: 'Burnt orange', hex: '#C2501E', onColor: '#FBF8F2' },
];

export function getCollectionColor(id: CollectionColorId): CollectionColorOption {
  return COLLECTION_COLORS.find((c) => c.id === id) ?? COLLECTION_COLORS[0];
}

export interface Collection {
  id: string;
  name: string;
  emoji: string;
  color: CollectionColorId;
  description: string;
  createdAt: number;
}

export interface Folder {
  id: string;
  collectionId: string;
  name: string;
  order: number;
}

export interface PromptVersion {
  id: string;
  text: string;
  savedAt: number;
}

export interface Prompt {
  id: string;
  collectionId: string;
  folderId: string | null;
  title: string;
  text: string;
  tags: string[];
  notes: string;
  isFavorite: boolean;
  workedWell: boolean;
  lastUsedAt: number | null;
  createdAt: number;
  updatedAt: number;
  versions: PromptVersion[];
}

export interface SlotValueRecord {
  key: string;
  label: string;
  lastValue: string;
  lastUsedAt: number;
  favorites: string[];
  recents: string[];
}

export type ActiveRoute =
  | { name: 'home' }
  | { name: 'collection'; collectionId: string };
