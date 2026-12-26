import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User as FirebaseUser,
} from 'firebase/auth';
import { Download, RotateCcw, Upload } from 'lucide-react';
import type {
  ActiveRoute,
  Collection,
  CollectionColorId,
  Folder,
  Prompt,
  SlotValueRecord,
} from './types';
import {
  DEMO_COLLECTION_ID,
  DEMO_PROMPT_ID,
  DEMO_SLOT_KEYS,
  createDemoLibrary,
} from './data/demoData';
import { extractSlots, makeId } from './utils/slots';
import {
  auth,
  googleProvider,
  isFirebaseConfigured,
} from './lib/firebase';
import {
  deleteCollectionCascade,
  deleteFolderAndUnfile,
  deletePromptCascade,
  deleteSlotValueDoc,
  loadUserLibrary,
  patchPromptFields,
  saveCollectionDoc,
  saveFolderDoc,
  savePromptDoc,
  savePromptVersion,
  saveSlotValueDoc,
  uploadLocalLibrary,
  type LibrarySnapshot,
} from './lib/firestoreStore';
import { SlotbookLogo } from './components/SlotbookLogo';
import { SplashScreen } from './components/SplashScreen';
import { IntroStory } from './components/IntroStory';
import { ThemeToggle } from './components/ThemeToggle';
import { AccountMenu, type SyncStatus } from './components/AccountMenu';
import { HomeView } from './components/HomeView';
import { CollectionView } from './components/CollectionView';
import { CopyDialog } from './components/CopyDialog';
import { PromptEditorDialog } from './components/PromptEditorDialog';
import { CollectionDialog } from './components/CollectionDialog';
import { FolderDialog } from './components/FolderDialog';

const STORAGE_KEY = 'slotbook-state-v3';
const LEGACY_STORAGE_KEYS = ['slotbook-state-v1', 'slotbook-state-v2'];
const DEMO_DISMISSED_KEY = 'slotbook-demo-dismissed';
const INTRO_SEEN_KEY = 'slotbook-intro-seen';

function isDemoDismissed(): boolean {
  try {
    return localStorage.getItem(DEMO_DISMISSED_KEY) === 'true';
  } catch {
    return false;
  }
}

function markDemoDismissed(): void {
  try {
    localStorage.setItem(DEMO_DISMISSED_KEY, 'true');
  } catch {
    // Ignore storage errors.
  }
}

const EMPTY_LIBRARY: LibrarySnapshot = {
  collections: [],
  folders: [],
  prompts: [],
  slotValues: {},
};

const LEGACY_SEED_COLLECTION_IDS = new Set([
  'col_liv_dre',
  'col_the_six',
  'col_morning_brew',
]);

const LEGACY_SEED_PROMPT_IDS = new Set([
  'prm_ld_mirror',
  'prm_ld_couple_banter',
  'prm_ld_walkout',
  'prm_ld_camera_base',
  'prm_ts_couch',
  'prm_ts_rooftop',
  'prm_mb_pourover',
]);

const LEGACY_SEED_SLOT_KEYS = [
  'outfit',
  'lighting',
  'mood',
  'location',
  'dialogue',
  'character',
];

const LEGACY_SEED_SLOT_VALUES = new Set([
  'oversized sage linen shirt and vintage straight-leg jeans',
  'golden-hour sunlight',
  'effortless weekend',
  'their sunlit Brooklyn kitchen',
  'We said five minutes twenty minutes ago.',
  'Maya (curly bob, tortoiseshell glasses)',
]);

function stripLegacySeedData(snapshot: LibrarySnapshot): {
  cleaned: LibrarySnapshot;
  removedSeedCollections: Collection[];
  removedSeedPrompts: Prompt[];
  removedSeedSlotKeys: string[];
} {
  const removedSeedCollections = snapshot.collections.filter((c) =>
    LEGACY_SEED_COLLECTION_IDS.has(c.id),
  );
  const removedSeedPrompts = snapshot.prompts.filter((p) =>
    LEGACY_SEED_PROMPT_IDS.has(p.id),
  );
  const removedSeedSlotKeys: string[] = [];

  const slotValues: Record<string, SlotValueRecord> = {};
  for (const [key, record] of Object.entries(snapshot.slotValues)) {
    const isSeedSlot =
      LEGACY_SEED_SLOT_KEYS.includes(key) &&
      LEGACY_SEED_SLOT_VALUES.has(record.lastValue);
    if (isSeedSlot) {
      removedSeedSlotKeys.push(key);
    } else {
      slotValues[key] = record;
    }
  }

  return {
    cleaned: {
      collections: snapshot.collections.filter(
        (c) => !LEGACY_SEED_COLLECTION_IDS.has(c.id),
      ),
      folders: snapshot.folders.filter(
        (f) => !LEGACY_SEED_COLLECTION_IDS.has(f.collectionId),
      ),
      prompts: snapshot.prompts.filter(
        (p) =>
          !LEGACY_SEED_PROMPT_IDS.has(p.id) &&
          !LEGACY_SEED_COLLECTION_IDS.has(p.collectionId),
      ),
      slotValues,
    },
    removedSeedCollections,
    removedSeedPrompts,
    removedSeedSlotKeys,
  };
}

function loadInitialState(): LibrarySnapshot {
  try {
    for (const key of LEGACY_STORAGE_KEYS) {
      localStorage.removeItem(key);
    }
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<LibrarySnapshot>;
      if (
        Array.isArray(parsed.collections) &&
        Array.isArray(parsed.folders) &&
        Array.isArray(parsed.prompts) &&
        parsed.slotValues &&
        typeof parsed.slotValues === 'object'
      ) {
        const cleaned = stripLegacySeedData({
          collections: parsed.collections,
          folders: parsed.folders,
          prompts: parsed.prompts,
          slotValues: parsed.slotValues,
        }).cleaned;
        if (
          cleaned.collections.length === 0 &&
          cleaned.prompts.length === 0 &&
          !isDemoDismissed()
        ) {
          return createDemoLibrary();
        }
        return cleaned;
      }
    }
  } catch {
    // Fall back cleanly.
  }
  return isDemoDismissed() ? EMPTY_LIBRARY : createDemoLibrary();
}

async function copyToClipboard(text: string): Promise<void> {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    await navigator.clipboard.writeText(text);
    return;
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand('copy');
  document.body.removeChild(textarea);
}

interface ToastState {
  message: string;
  undo?: () => void;
}

export function App() {
  const [introPhase, setIntroPhase] = useState<'splash' | 'story' | 'done'>('splash');
  const [logoReplayKey, setLogoReplayKey] = useState(0);

  const [state, setState] = useState<LibrarySnapshot>(loadInitialState);
  const stateRef = useRef(state);
  stateRef.current = state;

  const [route, setRoute] = useState<ActiveRoute>({ name: 'home' });
  const [searchQuery, setSearchQuery] = useState('');

  // Optional Firebase Auth + Sync state
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('local');
  const importInputRef = useRef<HTMLInputElement | null>(null);

  // Dialog states
  const [copyTarget, setCopyTarget] = useState<Prompt | null>(null);
  const [copyOpen, setCopyOpen] = useState(false);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingPrompt, setEditingPrompt] = useState<Prompt | null>(null);
  const [editorDefaults, setEditorDefaults] = useState<{
    collectionId: string;
    folderId: string | null;
  }>({ collectionId: '', folderId: null });

  const [collectionDialogOpen, setCollectionDialogOpen] = useState(false);
  const [editingCollection, setEditingCollection] = useState<Collection | null>(null);

  const [folderDialogOpen, setFolderDialogOpen] = useState(false);

  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = useCallback((next: ToastState) => {
    setToast(next);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), toast.undo ? 4500 : 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Always mirror state locally for instant zero-latency reloads
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors quietly.
    }
  }, [state]);

  // Helper to run background Firestore writes without blocking the UI
  const runCloudWrite = useCallback(
    (task: (uid: string) => Promise<void>) => {
      if (!user) return;
      setSyncStatus('syncing');
      task(user.uid)
        .then(() => setSyncStatus('synced'))
        .catch(() => {
          setSyncStatus('error');
          showToast({ message: 'Saved locally — cloud sync will retry.' });
        });
    },
    [user, showToast],
  );

  // Load cloud library (or upload local library on first sign-in)
  const syncWithCloud = useCallback(
    async (uid: string, announce = false) => {
      setSyncStatus('syncing');
      try {
        const rawCloud = await loadUserLibrary(uid);
        const {
          cleaned: cloud,
          removedSeedCollections,
          removedSeedPrompts,
          removedSeedSlotKeys,
        } = stripLegacySeedData(rawCloud);

        // Clean out any legacy dummy data that was uploaded during early setup
        if (
          removedSeedCollections.length > 0 ||
          removedSeedPrompts.length > 0 ||
          removedSeedSlotKeys.length > 0
        ) {
          await Promise.all([
            ...removedSeedCollections.map((c) => {
              const colFolders = rawCloud.folders
                .filter((f) => f.collectionId === c.id)
                .map((f) => f.id);
              const colPrompts = rawCloud.prompts.filter(
                (p) => p.collectionId === c.id,
              );
              return deleteCollectionCascade(uid, c.id, colFolders, colPrompts);
            }),
            ...removedSeedPrompts
              .filter(
                (p) => !removedSeedCollections.some((c) => c.id === p.collectionId),
              )
              .map((p) => deletePromptCascade(uid, p)),
            ...removedSeedSlotKeys.map((key) => deleteSlotValueDoc(uid, key)),
          ]);
        }

        const cloudEmpty =
          cloud.collections.length === 0 &&
          cloud.prompts.length === 0;

        if (cloudEmpty) {
          const local = stateRef.current;
          const localHasData =
            local.collections.length > 0 || local.prompts.length > 0;
          if (localHasData) {
            await uploadLocalLibrary(uid, local);
            setState(local);
            setSyncStatus('synced');
            if (announce) {
              showToast({ message: 'Backed up your local library to the cloud.' });
            }
            return;
          }
          if (!isDemoDismissed()) {
            const demo = createDemoLibrary();
            setState(demo);
            await uploadLocalLibrary(uid, demo);
            setSyncStatus('synced');
            return;
          }
        }

        setState(cloud);
        setSyncStatus('synced');
        if (announce) {
          showToast({ message: 'Synced with your Google account.' });
        }
      } catch (err) {
        console.error('Firestore sync error:', err);
        setSyncStatus('error');
        if (announce) {
          showToast({ message: 'Could not reach Firestore. Using local copy.' });
        }
      }
    },
    [showToast],
  );

  // Observe Firebase Auth state when configured
  useEffect(() => {
    if (!auth) return;
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        void syncWithCloud(nextUser.uid, false);
      } else {
        setSyncStatus('local');
      }
    });
    return () => unsubscribe();
  }, [syncWithCloud]);

  // Dynamic document title
  useEffect(() => {
    if (route.name === 'collection') {
      const col = state.collections.find((c) => c.id === route.collectionId);
      document.title = col ? `${col.name} | Slotbook` : 'Slotbook';
    } else {
      document.title = 'Slotbook — Prompt Library';
    }
  }, [route, state.collections]);

  const handleSignIn = async () => {
    if (!isFirebaseConfigured || !auth || !googleProvider) {
      showToast({
        message: 'Connect a Firebase project in .env.local to enable cloud sync.',
      });
      return;
    }
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      await syncWithCloud(cred.user.uid, true);
    } catch (err) {
      const code =
        typeof err === 'object' && err && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      if (code === 'auth/popup-closed-by-user') return;
      if (code === 'auth/unauthorized-domain') {
        showToast({ message: 'Add this domain to Firebase Authorized Domains.' });
        return;
      }
      showToast({ message: 'Sign-in cancelled or failed.' });
    }
  };

  const handleSignOut = async () => {
    if (!auth) return;
    await signOut(auth);
    setSyncStatus('local');
    showToast({ message: 'Signed out. Prompts stay cached on this device.' });
  };

  const activeCollection =
    route.name === 'collection'
      ? state.collections.find((c) => c.id === route.collectionId) ?? null
      : null;

  // --- Actions ---
  const handleCopyAction = async (prompt: Prompt) => {
    const slots = extractSlots(prompt.text);
    if (slots.length === 0) {
      const now = Date.now();
      await copyToClipboard(prompt.text);
      setState((prev) => ({
        ...prev,
        prompts: prev.prompts.map((p) =>
          p.id === prompt.id ? { ...p, lastUsedAt: now } : p,
        ),
      }));
      runCloudWrite((uid) =>
        patchPromptFields(uid, prompt.id, { lastUsedAt: now, updatedAt: now }),
      );
      showToast({ message: `Copied "${prompt.title}"` });
      return;
    }

    setCopyTarget(prompt);
    setCopyOpen(true);
  };

  const handleConfirmCopy = async (
    prompt: Prompt,
    values: Record<string, string>,
    filledText: string,
  ) => {
    await copyToClipboard(filledText);
    const now = Date.now();
    const slots = extractSlots(prompt.text);
    const updatedRecords: SlotValueRecord[] = [];

    setState((prev) => {
      const nextSlotValues = { ...prev.slotValues };
      for (const slot of slots) {
        const val = values[slot.key]?.trim();
        if (!val) continue;
        const existing = nextSlotValues[slot.key] ?? {
          key: slot.key,
          label: slot.label,
          lastValue: val,
          lastUsedAt: now,
          favorites: [],
          recents: [],
        };
        const nextRecents = [
          val,
          ...existing.recents.filter((r) => r !== val),
        ].slice(0, 6);
        const record: SlotValueRecord = {
          ...existing,
          label: slot.label,
          lastValue: val,
          lastUsedAt: now,
          recents: nextRecents,
        };
        nextSlotValues[slot.key] = record;
        updatedRecords.push(record);
      }

      return {
        ...prev,
        slotValues: nextSlotValues,
        prompts: prev.prompts.map((p) =>
          p.id === prompt.id ? { ...p, lastUsedAt: now } : p,
        ),
      };
    });

    runCloudWrite(async (uid) => {
      await Promise.all([
        patchPromptFields(uid, prompt.id, { lastUsedAt: now, updatedAt: now }),
        ...updatedRecords.map((rec) => saveSlotValueDoc(uid, rec)),
      ]);
    });

    showToast({ message: `Copied "${prompt.title}"` });
  };

  const handleToggleFavoriteSlotValue = (
    slotKey: string,
    label: string,
    value: string,
  ) => {
    const clean = value.trim();
    if (!clean) return;
    let updatedRecord: SlotValueRecord | null = null;

    setState((prev) => {
      const existing = prev.slotValues[slotKey] ?? {
        key: slotKey,
        label,
        lastValue: clean,
        lastUsedAt: Date.now(),
        favorites: [],
        recents: [],
      };
      const exists = existing.favorites.includes(clean);
      const favorites = exists
        ? existing.favorites.filter((item) => item !== clean)
        : [clean, ...existing.favorites];
      updatedRecord = { ...existing, favorites };
      return {
        ...prev,
        slotValues: {
          ...prev.slotValues,
          [slotKey]: updatedRecord,
        },
      };
    });

    if (updatedRecord) {
      const record = updatedRecord;
      runCloudWrite((uid) => saveSlotValueDoc(uid, record));
    }
  };

  const handleToggleFavorite = (promptId: string) => {
    const existing = stateRef.current.prompts.find((p) => p.id === promptId);
    if (!existing) return;
    const nextVal = !existing.isFavorite;
    const now = Date.now();
    setState((prev) => ({
      ...prev,
      prompts: prev.prompts.map((p) =>
        p.id === promptId ? { ...p, isFavorite: nextVal, updatedAt: now } : p,
      ),
    }));
    runCloudWrite((uid) =>
      patchPromptFields(uid, promptId, { isFavorite: nextVal, updatedAt: now }),
    );
  };

  const handleToggleWorkedWell = (promptId: string) => {
    const existing = stateRef.current.prompts.find((p) => p.id === promptId);
    if (!existing) return;
    const nextVal = !existing.workedWell;
    const now = Date.now();
    setState((prev) => ({
      ...prev,
      prompts: prev.prompts.map((p) =>
        p.id === promptId ? { ...p, workedWell: nextVal, updatedAt: now } : p,
      ),
    }));
    runCloudWrite((uid) =>
      patchPromptFields(uid, promptId, { workedWell: nextVal, updatedAt: now }),
    );
  };

  const handleSavePrompt = (draft: {
    id?: string;
    title: string;
    collectionId: string;
    folderId: string | null;
    text: string;
    tags: string[];
    notes: string;
    isFavorite: boolean;
    workedWell: boolean;
  }) => {
    const now = Date.now();
    if (draft.id) {
      const existing = stateRef.current.prompts.find((p) => p.id === draft.id);
      if (!existing) return;
      const textChanged = existing.text !== draft.text;
      const newVersion = textChanged
        ? { id: makeId('ver'), text: existing.text, savedAt: now }
        : null;
      const updated: Prompt = {
        ...existing,
        ...draft,
        updatedAt: now,
        versions: newVersion
          ? [...existing.versions, newVersion].slice(-20)
          : existing.versions,
      };
      setState((prev) => ({
        ...prev,
        prompts: prev.prompts.map((p) => (p.id === draft.id ? updated : p)),
      }));
      runCloudWrite(async (uid) => {
        await savePromptDoc(uid, updated);
        if (newVersion) {
          await savePromptVersion(uid, updated.id, newVersion);
        }
      });
      showToast({ message: 'Prompt saved' });
    } else {
      const next: Prompt = {
        id: makeId('prm'),
        collectionId: draft.collectionId,
        folderId: draft.folderId,
        title: draft.title,
        text: draft.text,
        tags: draft.tags,
        notes: draft.notes,
        isFavorite: draft.isFavorite,
        workedWell: draft.workedWell,
        lastUsedAt: null,
        createdAt: now,
        updatedAt: now,
        versions: [],
      };
      setState((prev) => ({
        ...prev,
        prompts: [next, ...prev.prompts],
      }));
      runCloudWrite((uid) => savePromptDoc(uid, next));
      showToast({ message: 'Added new prompt' });
    }
  };

  const handleRestoreVersion = (promptId: string, versionText: string) => {
    const existing = stateRef.current.prompts.find((p) => p.id === promptId);
    if (!existing || existing.text === versionText) return;
    const now = Date.now();
    const snapshot = { id: makeId('ver'), text: existing.text, savedAt: now };
    const updated: Prompt = {
      ...existing,
      text: versionText,
      updatedAt: now,
      versions: [...existing.versions, snapshot].slice(-20),
    };
    setState((prev) => ({
      ...prev,
      prompts: prev.prompts.map((p) => (p.id === promptId ? updated : p)),
    }));
    runCloudWrite(async (uid) => {
      await savePromptDoc(uid, updated);
      await savePromptVersion(uid, promptId, snapshot);
    });
    showToast({ message: 'Version restored (previous text saved)' });
  };

  const handleDuplicatePrompt = (prompt: Prompt) => {
    const now = Date.now();
    const copy: Prompt = {
      ...prompt,
      id: makeId('prm'),
      title: `${prompt.title} (copy)`,
      lastUsedAt: null,
      createdAt: now,
      updatedAt: now,
      versions: [],
    };
    setState((prev) => ({
      ...prev,
      prompts: [copy, ...prev.prompts],
    }));
    runCloudWrite((uid) => savePromptDoc(uid, copy));
    showToast({ message: 'Duplicated prompt' });
  };

  const handleDeletePrompt = (prompt: Prompt) => {
    if (prompt.id === DEMO_PROMPT_ID) markDemoDismissed();
    setState((prev) => ({
      ...prev,
      prompts: prev.prompts.filter((p) => p.id !== prompt.id),
    }));
    runCloudWrite((uid) => deletePromptCascade(uid, prompt));
    showToast({
      message: `Deleted "${prompt.title}"`,
      undo: () => {
        setState((prev) => ({
          ...prev,
          prompts: [prompt, ...prev.prompts],
        }));
        runCloudWrite(async (uid) => {
          await savePromptDoc(uid, prompt);
          await Promise.all(
            prompt.versions.map((v) => savePromptVersion(uid, prompt.id, v)),
          );
        });
      },
    });
  };

  const handleSaveCollection = (draft: {
    id?: string;
    name: string;
    emoji: string;
    color: CollectionColorId;
    description: string;
  }) => {
    if (draft.id) {
      const existing = stateRef.current.collections.find((c) => c.id === draft.id);
      if (!existing) return;
      const updated: Collection = { ...existing, ...draft };
      setState((prev) => ({
        ...prev,
        collections: prev.collections.map((c) => (c.id === draft.id ? updated : c)),
      }));
      runCloudWrite((uid) => saveCollectionDoc(uid, updated));
      showToast({ message: 'Collection updated' });
    } else {
      const next: Collection = {
        id: makeId('col'),
        name: draft.name,
        emoji: draft.emoji,
        color: draft.color,
        description: draft.description,
        createdAt: Date.now(),
      };
      const defaultFolders: Folder[] = [
        { id: makeId('fld'), collectionId: next.id, name: 'Characters', order: 0 },
        { id: makeId('fld'), collectionId: next.id, name: 'Scenes', order: 1 },
        { id: makeId('fld'), collectionId: next.id, name: 'Outfits', order: 2 },
      ];
      setState((prev) => ({
        ...prev,
        collections: [...prev.collections, next],
        folders: [...prev.folders, ...defaultFolders],
      }));
      runCloudWrite(async (uid) => {
        await saveCollectionDoc(uid, next);
        await Promise.all(defaultFolders.map((f) => saveFolderDoc(uid, f)));
      });
      showToast({ message: `Created "${next.name}"` });
    }
  };

  const handleDeleteCollection = (collection: Collection) => {
    if (collection.id === DEMO_COLLECTION_ID) markDemoDismissed();
    const removedFolders = stateRef.current.folders.filter(
      (f) => f.collectionId === collection.id,
    );
    const removedPrompts = stateRef.current.prompts.filter(
      (p) => p.collectionId === collection.id,
    );
    setState((prev) => ({
      ...prev,
      collections: prev.collections.filter((c) => c.id !== collection.id),
      folders: prev.folders.filter((f) => f.collectionId !== collection.id),
      prompts: prev.prompts.filter((p) => p.collectionId !== collection.id),
    }));
    if (route.name === 'collection' && route.collectionId === collection.id) {
      setRoute({ name: 'home' });
    }
    runCloudWrite((uid) =>
      deleteCollectionCascade(
        uid,
        collection.id,
        removedFolders.map((f) => f.id),
        removedPrompts,
      ),
    );
    showToast({
      message: `Deleted "${collection.name}"`,
      undo: () => {
        setState((prev) => ({
          ...prev,
          collections: [...prev.collections, collection],
          folders: [...prev.folders, ...removedFolders],
          prompts: [...removedPrompts, ...prev.prompts],
        }));
        runCloudWrite((uid) =>
          uploadLocalLibrary(uid, {
            collections: [collection],
            folders: removedFolders,
            prompts: removedPrompts,
            slotValues: {},
          }),
        );
      },
    });
  };

  const handleCreateFolder = (name: string) => {
    if (!activeCollection) return;
    const existing = stateRef.current.folders.filter(
      (f) => f.collectionId === activeCollection.id,
    );
    const next: Folder = {
      id: makeId('fld'),
      collectionId: activeCollection.id,
      name,
      order: existing.length,
    };
    setState((prev) => ({ ...prev, folders: [...prev.folders, next] }));
    runCloudWrite((uid) => saveFolderDoc(uid, next));
    showToast({ message: `Added "${name}" folder` });
  };

  const handleDeleteFolder = (folder: Folder) => {
    const affectedPromptIds = stateRef.current.prompts
      .filter((p) => p.folderId === folder.id)
      .map((p) => p.id);
    setState((prev) => ({
      ...prev,
      folders: prev.folders.filter((f) => f.id !== folder.id),
      prompts: prev.prompts.map((p) =>
        p.folderId === folder.id ? { ...p, folderId: null } : p,
      ),
    }));
    runCloudWrite((uid) =>
      deleteFolderAndUnfile(uid, folder.collectionId, folder.id, affectedPromptIds),
    );
    showToast({ message: `Removed "${folder.name}" (prompts moved to Unfiled)` });
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `slotbook-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast({ message: 'Exported JSON backup' });
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text()) as Partial<LibrarySnapshot>;
      if (
        !Array.isArray(parsed.collections) ||
        !Array.isArray(parsed.folders) ||
        !Array.isArray(parsed.prompts) ||
        !parsed.slotValues
      ) {
        showToast({ message: 'That file does not look like a Slotbook backup.' });
        return;
      }
      const next: LibrarySnapshot = {
        collections: parsed.collections,
        folders: parsed.folders,
        prompts: parsed.prompts,
        slotValues: parsed.slotValues,
      };
      setState(next);
      setRoute({ name: 'home' });
      runCloudWrite((uid) => uploadLocalLibrary(uid, next));
      showToast({ message: `Imported ${next.prompts.length} prompts.` });
    } catch {
      showToast({ message: 'Could not read that JSON file.' });
    }
  };

  const handleRemoveDemo = () => {
    const demoCollection = stateRef.current.collections.find(
      (c) => c.id === DEMO_COLLECTION_ID,
    );
    const demoFolderIds = stateRef.current.folders
      .filter((f) => f.collectionId === DEMO_COLLECTION_ID)
      .map((f) => f.id);
    const demoPrompts = stateRef.current.prompts.filter(
      (p) => p.id === DEMO_PROMPT_ID || p.collectionId === DEMO_COLLECTION_ID,
    );

    try {
      localStorage.setItem(DEMO_DISMISSED_KEY, 'true');
    } catch {
      // Ignore storage errors.
    }

    setState((prev) => {
      const nextSlotValues = { ...prev.slotValues };
      // Only remove untouched demo slot keys if no remaining prompts reference them
      const remainingText = prev.prompts
        .filter((p) => p.id !== DEMO_PROMPT_ID && p.collectionId !== DEMO_COLLECTION_ID)
        .map((p) => p.text)
        .join(' ');
      for (const key of DEMO_SLOT_KEYS) {
        if (!remainingText.includes(key)) {
          delete nextSlotValues[key];
        }
      }
      return {
        collections: prev.collections.filter((c) => c.id !== DEMO_COLLECTION_ID),
        folders: prev.folders.filter((f) => f.collectionId !== DEMO_COLLECTION_ID),
        prompts: prev.prompts.filter(
          (p) => p.id !== DEMO_PROMPT_ID && p.collectionId !== DEMO_COLLECTION_ID,
        ),
        slotValues: nextSlotValues,
      };
    });

    if (route.name === 'collection' && route.collectionId === DEMO_COLLECTION_ID) {
      setRoute({ name: 'home' });
    }

    if (demoCollection || demoPrompts.length > 0) {
      runCloudWrite(async (uid) => {
        if (demoCollection) {
          await deleteCollectionCascade(
            uid,
            DEMO_COLLECTION_ID,
            demoFolderIds,
            demoPrompts,
          );
        } else {
          await Promise.all(demoPrompts.map((p) => deletePromptCascade(uid, p)));
        }
      });
    }

    showToast({ message: 'Removed demo data. Start fresh!' });
  };

  const hasDemo =
    state.collections.some((c) => c.id === DEMO_COLLECTION_ID) ||
    state.prompts.some((p) => p.id === DEMO_PROMPT_ID);

  const openNewPrompt = (collectionId?: string, folderId: string | null = null) => {
    if (stateRef.current.collections.length === 0) {
      setEditingCollection(null);
      setCollectionDialogOpen(true);
      showToast({ message: 'Create a collection first, then add prompts inside it.' });
      return;
    }
    setEditingPrompt(null);
    setEditorDefaults({
      collectionId: collectionId ?? activeCollection?.id ?? state.collections[0]?.id ?? '',
      folderId,
    });
    setEditorOpen(true);
  };

  const openEditPrompt = (prompt: Prompt) => {
    setEditingPrompt(prompt);
    setEditorDefaults({
      collectionId: prompt.collectionId,
      folderId: prompt.folderId,
    });
    setEditorOpen(true);
  };

  const openNewCollection = () => {
    setEditingCollection(null);
    setCollectionDialogOpen(true);
  };

  const openEditCollection = (collection: Collection) => {
    setEditingCollection(collection);
    setCollectionDialogOpen(true);
  };

  const copyCollection = copyTarget
    ? state.collections.find((c) => c.id === copyTarget.collectionId)
    : undefined;

  return (
    <MotionConfig reducedMotion="user">
      {/* Subtle 3% tiled paper grain overlay */}
      <div className="paper-grain" aria-hidden="true" />

      {/* Hidden file picker for JSON import */}
      <input
        ref={importInputRef}
        type="file"
        accept="application/json,.json"
        className="visually-hidden"
        onChange={handleImportFile}
      />

      {/* Animated SVG splash screen followed by short non-interactive intro reel */}
      <AnimatePresence mode="wait">
        {introPhase === 'splash' && (
          <SplashScreen
            key="slotbook-splash"
            onDone={() => {
              let seen = false;
              try {
                seen = localStorage.getItem(INTRO_SEEN_KEY) === 'true';
              } catch {
                seen = false;
              }
              setIntroPhase(seen ? 'done' : 'story');
            }}
          />
        )}
        {introPhase === 'story' && (
          <IntroStory
            key="slotbook-story"
            onDone={() => {
              try {
                localStorage.setItem(INTRO_SEEN_KEY, 'true');
              } catch {
                // Ignore storage errors.
              }
              setIntroPhase('done');
            }}
          />
        )}
      </AnimatePresence>

      <div className="relative min-h-dvh">
        <a href="#page-heading" className="skip-link visually-hidden">
          Skip to content
        </a>

        {/* Header */}
        <header className="border-b-[1.5px] border-border bg-bg/95">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
            <button
              type="button"
              onClick={() => {
                setRoute({ name: 'home' });
                setSearchQuery('');
                setLogoReplayKey((k) => k + 1);
              }}
              className="inline-flex items-center rounded-[6px] p-1 -ml-1 cursor-pointer"
              title="Go home (replay logo)"
            >
              <SlotbookLogo size="sm" animate replayKey={logoReplayKey} />
            </button>

            <div className="flex items-center gap-2">
              {!user && (
                <>
                  <button
                    type="button"
                    onClick={() => importInputRef.current?.click()}
                    className="btn-secondary hidden h-10 items-center gap-1.5 px-3 text-xs sm:inline-flex cursor-pointer"
                    title="Import JSON backup"
                  >
                    <Upload className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                    <span>Import</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleExportJson}
                    className="btn-secondary hidden h-10 items-center gap-1.5 px-3 text-xs sm:inline-flex cursor-pointer"
                    title="Download JSON backup"
                  >
                    <Download className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                    <span>Export</span>
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => {
                  try {
                    localStorage.removeItem(INTRO_SEEN_KEY);
                  } catch {
                    // Ignore storage errors.
                  }
                  setIntroPhase('splash');
                }}
                className="btn-secondary hidden h-10 items-center gap-1.5 px-3 text-xs md:inline-flex cursor-pointer"
                title="Replay intro"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>Intro</span>
              </button>
              <AccountMenu
                user={user}
                syncStatus={syncStatus}
                firebaseReady={isFirebaseConfigured}
                onSignIn={() => void handleSignIn()}
                onSignOut={() => void handleSignOut()}
                onForceSync={() => {
                  if (user) void syncWithCloud(user.uid, true);
                }}
                onExport={handleExportJson}
                onImport={() => importInputRef.current?.click()}
              />
              <ThemeToggle />
            </div>
          </div>
        </header>

        {/* Main workspace */}
        <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-12">
          <AnimatePresence mode="wait">
            {route.name === 'collection' && activeCollection ? (
              <CollectionView
                key={`col-${activeCollection.id}`}
                collection={activeCollection}
                folders={state.folders}
                prompts={state.prompts}
                onBack={() => setRoute({ name: 'home' })}
                onEditCollection={openEditCollection}
                onNewFolder={() => setFolderDialogOpen(true)}
                onDeleteFolder={handleDeleteFolder}
                onNewPrompt={(folderId) => openNewPrompt(activeCollection.id, folderId)}
                onCopyAction={handleCopyAction}
                onEditPrompt={openEditPrompt}
                onDuplicatePrompt={handleDuplicatePrompt}
                onDeletePrompt={handleDeletePrompt}
                onToggleFavorite={handleToggleFavorite}
                onToggleWorkedWell={handleToggleWorkedWell}
              />
            ) : (
              <HomeView
                key="home"
                collections={state.collections}
                folders={state.folders}
                prompts={state.prompts}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                onOpenCollection={(id) => setRoute({ name: 'collection', collectionId: id })}
                onNewCollection={openNewCollection}
                onEditCollection={openEditCollection}
                onDeleteCollection={handleDeleteCollection}
                onNewPrompt={() => openNewPrompt()}
                hasDemo={hasDemo}
                onRemoveDemo={handleRemoveDemo}
                onCopyAction={handleCopyAction}
                onEditPrompt={openEditPrompt}
                onDuplicatePrompt={handleDuplicatePrompt}
                onDeletePrompt={handleDeletePrompt}
                onToggleFavorite={handleToggleFavorite}
                onToggleWorkedWell={handleToggleWorkedWell}
              />
            )}
          </AnimatePresence>
        </main>

        {/* Footer status */}
        <footer className="mx-auto max-w-6xl border-t border-border px-5 py-6 text-xs text-muted sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono">
            <span>
              {user
                ? syncStatus === 'error'
                  ? 'Offline — changes saved on this device.'
                  : syncStatus === 'syncing'
                    ? 'Syncing with Firestore...'
                    : `Synced to ${user.email}`
                : 'Saved on this device. Sign in to sync across devices.'}
            </span>
            <button
              type="button"
              onClick={handleExportJson}
              className="underline underline-offset-4 hover:text-ink cursor-pointer"
            >
              Export backup
            </button>
          </div>
        </footer>
      </div>

      {/* Dialogs */}
      <CopyDialog
        prompt={copyTarget}
        collection={copyCollection}
        slotValues={state.slotValues}
        open={copyOpen}
        onOpenChange={setCopyOpen}
        onConfirmCopy={handleConfirmCopy}
        onToggleFavoriteSlotValue={handleToggleFavoriteSlotValue}
      />

      <PromptEditorDialog
        open={editorOpen}
        onOpenChange={setEditorOpen}
        prompt={editingPrompt}
        collections={state.collections}
        folders={state.folders}
        defaultCollectionId={editorDefaults.collectionId}
        defaultFolderId={editorDefaults.folderId}
        onSave={handleSavePrompt}
        onRestoreVersion={handleRestoreVersion}
      />

      <CollectionDialog
        open={collectionDialogOpen}
        onOpenChange={setCollectionDialogOpen}
        collection={editingCollection}
        onSave={handleSaveCollection}
      />

      <FolderDialog
        open={folderDialogOpen}
        onOpenChange={setFolderDialogOpen}
        onSave={handleCreateFolder}
      />

      {/* Polite status toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-[8px] border-[1.5px] border-shadow bg-ink px-4 py-2.5 text-sm font-medium text-bg shadow-[4px_4px_0_0_var(--accent)]"
          >
            <span>{toast.message}</span>
            {toast.undo && (
              <button
                type="button"
                onClick={() => {
                  toast.undo?.();
                  setToast(null);
                }}
                className="rounded-[4px] border border-bg/40 px-2 py-0.5 font-mono text-xs underline-offset-2 hover:bg-bg/15 cursor-pointer"
              >
                Undo
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}

export default App;
