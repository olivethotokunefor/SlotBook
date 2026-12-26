import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { db } from './firebase';
import type {
  Collection,
  CollectionColorId,
  Folder,
  Prompt,
  PromptVersion,
  SlotValueRecord,
} from '../types';

export interface LibrarySnapshot {
  collections: Collection[];
  folders: Folder[];
  prompts: Prompt[];
  slotValues: Record<string, SlotValueRecord>;
}

const MAX_BATCH_OPS = 450;

function requireDb() {
  if (!db) throw new Error('Firebase is not configured yet.');
  return db;
}

/** Exact document shapes matching firestore.rules */
function toCollectionDoc(c: Collection) {
  return {
    name: c.name.slice(0, 120),
    emoji: c.emoji.slice(0, 16) || '📁',
    color: c.color as CollectionColorId,
    description: c.description.slice(0, 1000),
    createdAt: Math.round(c.createdAt),
  };
}

function toFolderDoc(f: Folder) {
  return {
    name: f.name.slice(0, 80),
    order: Math.max(0, Math.round(f.order)),
  };
}

function toPromptDoc(p: Prompt) {
  return {
    collectionId: p.collectionId.slice(0, 120),
    folderId: p.folderId ? p.folderId.slice(0, 120) : null,
    title: p.title.slice(0, 200),
    text: p.text.slice(0, 20000),
    tags: p.tags
      .map((t) => t.trim().slice(0, 64))
      .filter(Boolean)
      .slice(0, 30),
    notes: p.notes.slice(0, 5000),
    isFavorite: Boolean(p.isFavorite),
    workedWell: Boolean(p.workedWell),
    lastUsedAt: p.lastUsedAt === null ? null : Math.round(p.lastUsedAt),
    createdAt: Math.round(p.createdAt),
    updatedAt: Math.round(p.updatedAt),
  };
}

function toVersionDoc(v: PromptVersion) {
  return {
    text: v.text.slice(0, 20000),
    savedAt: Math.round(v.savedAt),
  };
}

function toSlotValueDoc(s: SlotValueRecord) {
  return {
    label: s.label.slice(0, 120),
    lastValue: s.lastValue.slice(0, 2000),
    lastUsedAt: Math.round(s.lastUsedAt),
    favorites: s.favorites.map((v) => v.slice(0, 2000)).slice(0, 100),
    recents: s.recents.map((v) => v.slice(0, 2000)).slice(0, 30),
  };
}

export async function loadUserLibrary(uid: string): Promise<LibrarySnapshot> {
  const firestore = requireDb();
  const [colSnap, promptSnap, slotSnap] = await Promise.all([
    getDocs(collection(firestore, 'users', uid, 'collections')),
    getDocs(collection(firestore, 'users', uid, 'prompts')),
    getDocs(collection(firestore, 'users', uid, 'slotValues')),
  ]);

  const collections: Collection[] = colSnap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      name: String(data.name ?? ''),
      emoji: String(data.emoji ?? '📁'),
      color: (data.color as CollectionColorId) ?? 'green',
      description: String(data.description ?? ''),
      createdAt: Number(data.createdAt ?? Date.now()),
    };
  });

  // Load each collection's folders in parallel
  const folderLists = await Promise.all(
    collections.map(async (col) => {
      const snap = await getDocs(
        collection(firestore, 'users', uid, 'collections', col.id, 'folders'),
      );
      return snap.docs.map((d): Folder => {
        const data = d.data();
        return {
          id: d.id,
          collectionId: col.id,
          name: String(data.name ?? ''),
          order: Number(data.order ?? 0),
        };
      });
    }),
  );
  const folders = folderLists.flat();

  // Load prompts and their version histories in parallel
  const prompts = await Promise.all(
    promptSnap.docs.map(async (d): Promise<Prompt> => {
      const data = d.data();
      const verSnap = await getDocs(
        collection(firestore, 'users', uid, 'prompts', d.id, 'versions'),
      );
      const versions: PromptVersion[] = verSnap.docs
        .map((vd) => {
          const vdata = vd.data();
          return {
            id: vd.id,
            text: String(vdata.text ?? ''),
            savedAt: Number(vdata.savedAt ?? Date.now()),
          };
        })
        .sort((a, b) => a.savedAt - b.savedAt);

      return {
        id: d.id,
        collectionId: String(data.collectionId ?? ''),
        folderId: typeof data.folderId === 'string' ? data.folderId : null,
        title: String(data.title ?? ''),
        text: String(data.text ?? ''),
        tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
        notes: String(data.notes ?? ''),
        isFavorite: Boolean(data.isFavorite),
        workedWell: Boolean(data.workedWell),
        lastUsedAt:
          typeof data.lastUsedAt === 'number' ? data.lastUsedAt : null,
        createdAt: Number(data.createdAt ?? Date.now()),
        updatedAt: Number(data.updatedAt ?? Date.now()),
        versions,
      };
    }),
  );

  const slotValues: Record<string, SlotValueRecord> = {};
  for (const d of slotSnap.docs) {
    const data = d.data();
    slotValues[d.id] = {
      key: d.id,
      label: String(data.label ?? d.id),
      lastValue: String(data.lastValue ?? ''),
      lastUsedAt: Number(data.lastUsedAt ?? Date.now()),
      favorites: Array.isArray(data.favorites) ? data.favorites.map(String) : [],
      recents: Array.isArray(data.recents) ? data.recents.map(String) : [],
    };
  }

  return { collections, folders, prompts, slotValues };
}

/** Upload an entire local library snapshot into Firestore in safe batches. */
export async function uploadLocalLibrary(
  uid: string,
  snapshot: LibrarySnapshot,
): Promise<void> {
  const firestore = requireDb();
  const ops: Array<(batch: ReturnType<typeof writeBatch>) => void> = [];

  for (const c of snapshot.collections) {
    ops.push((b) =>
      b.set(doc(firestore, 'users', uid, 'collections', c.id), toCollectionDoc(c)),
    );
  }
  for (const f of snapshot.folders) {
    ops.push((b) =>
      b.set(
        doc(firestore, 'users', uid, 'collections', f.collectionId, 'folders', f.id),
        toFolderDoc(f),
      ),
    );
  }
  for (const p of snapshot.prompts) {
    ops.push((b) =>
      b.set(doc(firestore, 'users', uid, 'prompts', p.id), toPromptDoc(p)),
    );
    for (const v of p.versions) {
      ops.push((b) =>
        b.set(
          doc(firestore, 'users', uid, 'prompts', p.id, 'versions', v.id),
          toVersionDoc(v),
        ),
      );
    }
  }
  for (const s of Object.values(snapshot.slotValues)) {
    ops.push((b) =>
      b.set(doc(firestore, 'users', uid, 'slotValues', s.key), toSlotValueDoc(s)),
    );
  }

  for (let i = 0; i < ops.length; i += MAX_BATCH_OPS) {
    const batch = writeBatch(firestore);
    for (const op of ops.slice(i, i + MAX_BATCH_OPS)) {
      op(batch);
    }
    await batch.commit();
  }
}

export async function saveCollectionDoc(uid: string, c: Collection) {
  await setDoc(doc(requireDb(), 'users', uid, 'collections', c.id), toCollectionDoc(c));
}

export async function deleteCollectionCascade(
  uid: string,
  collectionId: string,
  folderIds: string[],
  promptsToDelete: Prompt[],
) {
  const firestore = requireDb();
  const ops: Array<(b: ReturnType<typeof writeBatch>) => void> = [];

  for (const fid of folderIds) {
    ops.push((b) =>
      b.delete(doc(firestore, 'users', uid, 'collections', collectionId, 'folders', fid)),
    );
  }
  for (const p of promptsToDelete) {
    for (const v of p.versions) {
      ops.push((b) =>
        b.delete(doc(firestore, 'users', uid, 'prompts', p.id, 'versions', v.id)),
      );
    }
    ops.push((b) => b.delete(doc(firestore, 'users', uid, 'prompts', p.id)));
  }
  ops.push((b) => b.delete(doc(firestore, 'users', uid, 'collections', collectionId)));

  for (let i = 0; i < ops.length; i += MAX_BATCH_OPS) {
    const batch = writeBatch(firestore);
    for (const op of ops.slice(i, i + MAX_BATCH_OPS)) op(batch);
    await batch.commit();
  }
}

export async function saveFolderDoc(uid: string, f: Folder) {
  await setDoc(
    doc(requireDb(), 'users', uid, 'collections', f.collectionId, 'folders', f.id),
    toFolderDoc(f),
  );
}

export async function deleteFolderAndUnfile(
  uid: string,
  collectionId: string,
  folderId: string,
  affectedPromptIds: string[],
) {
  const firestore = requireDb();
  const batch = writeBatch(firestore);
  batch.delete(
    doc(firestore, 'users', uid, 'collections', collectionId, 'folders', folderId),
  );
  const now = Date.now();
  for (const pid of affectedPromptIds) {
    batch.update(doc(firestore, 'users', uid, 'prompts', pid), {
      folderId: null,
      updatedAt: now,
    });
  }
  await batch.commit();
}

export async function savePromptDoc(uid: string, p: Prompt) {
  await setDoc(doc(requireDb(), 'users', uid, 'prompts', p.id), toPromptDoc(p));
}

export async function patchPromptFields(
  uid: string,
  promptId: string,
  fields: Partial<
    Pick<Prompt, 'isFavorite' | 'workedWell' | 'lastUsedAt' | 'updatedAt' | 'folderId'>
  >,
) {
  await updateDoc(doc(requireDb(), 'users', uid, 'prompts', promptId), fields);
}

export async function savePromptVersion(
  uid: string,
  promptId: string,
  version: PromptVersion,
) {
  await setDoc(
    doc(requireDb(), 'users', uid, 'prompts', promptId, 'versions', version.id),
    toVersionDoc(version),
  );
}

export async function deletePromptCascade(uid: string, prompt: Prompt) {
  const firestore = requireDb();
  if (prompt.versions.length === 0) {
    await deleteDoc(doc(firestore, 'users', uid, 'prompts', prompt.id));
    return;
  }
  const batch = writeBatch(firestore);
  for (const v of prompt.versions) {
    batch.delete(doc(firestore, 'users', uid, 'prompts', prompt.id, 'versions', v.id));
  }
  batch.delete(doc(firestore, 'users', uid, 'prompts', prompt.id));
  await batch.commit();
}

export async function saveSlotValueDoc(uid: string, record: SlotValueRecord) {
  await setDoc(
    doc(requireDb(), 'users', uid, 'slotValues', record.key),
    toSlotValueDoc(record),
  );
}

export async function deleteSlotValueDoc(uid: string, slotKey: string) {
  await deleteDoc(doc(requireDb(), 'users', uid, 'slotValues', slotKey));
}
