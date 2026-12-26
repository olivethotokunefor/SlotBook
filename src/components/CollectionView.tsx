import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, FolderPlus, Pencil, Plus, Trash2 } from 'lucide-react';
import type { Collection, Folder, Prompt } from '../types';
import { getCollectionColor } from '../types';
import { PromptCard } from './PromptCard';
import { EmptyState } from './EmptyState';

interface CollectionViewProps {
  collection: Collection;
  folders: Folder[];
  prompts: Prompt[];
  onBack: () => void;
  onEditCollection: (c: Collection) => void;
  onNewFolder: () => void;
  onDeleteFolder: (folder: Folder) => void;
  onNewPrompt: (folderId: string | null) => void;
  onCopyAction: (p: Prompt) => void | Promise<void>;
  onEditPrompt: (p: Prompt) => void;
  onDuplicatePrompt: (p: Prompt) => void;
  onDeletePrompt: (p: Prompt) => void;
  onToggleFavorite: (id: string) => void;
  onToggleWorkedWell: (id: string) => void;
}

export function CollectionView({
  collection,
  folders,
  prompts,
  onBack,
  onEditCollection,
  onNewFolder,
  onDeleteFolder,
  onNewPrompt,
  onCopyAction,
  onEditPrompt,
  onDuplicatePrompt,
  onDeletePrompt,
  onToggleFavorite,
  onToggleWorkedWell,
}: CollectionViewProps) {
  const prefersReducedMotion = useReducedMotion();
  const [selectedFolderId, setSelectedFolderId] = useState<string>('__all__');
  const color = getCollectionColor(collection.color);

  const sortedFolders = useMemo(
    () =>
      folders
        .filter((f) => f.collectionId === collection.id)
        .sort((a, b) => a.order - b.order),
    [folders, collection.id],
  );

  const folderMap = useMemo(
    () => new Map(sortedFolders.map((f) => [f.id, f])),
    [sortedFolders],
  );

  const collectionPrompts = useMemo(
    () => prompts.filter((p) => p.collectionId === collection.id),
    [prompts, collection.id],
  );

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    let unfiled = 0;
    for (const p of collectionPrompts) {
      if (p.folderId && folderMap.has(p.folderId)) {
        map.set(p.folderId, (map.get(p.folderId) ?? 0) + 1);
      } else {
        unfiled += 1;
      }
    }
    return { map, unfiled };
  }, [collectionPrompts, folderMap]);

  const activeFolderId =
    selectedFolderId !== '__all__' &&
    selectedFolderId !== '__unfiled__' &&
    !folderMap.has(selectedFolderId)
      ? '__all__'
      : selectedFolderId;

  const visiblePrompts = useMemo(() => {
    const filtered = collectionPrompts.filter((p) => {
      if (activeFolderId === '__all__') return true;
      if (activeFolderId === '__unfiled__') return !p.folderId || !folderMap.has(p.folderId);
      return p.folderId === activeFolderId;
    });

    // Favorites pinned at top, then worked-well, then most recently used
    return filtered.sort((a, b) => {
      if (a.isFavorite !== b.isFavorite) return a.isFavorite ? -1 : 1;
      if (a.workedWell !== b.workedWell) return a.workedWell ? -1 : 1;
      return (b.lastUsedAt ?? b.updatedAt) - (a.lastUsedAt ?? a.updatedAt);
    });
  }, [collectionPrompts, activeFolderId, folderMap]);

  const currentFolder =
    activeFolderId !== '__all__' && activeFolderId !== '__unfiled__'
      ? folderMap.get(activeFolderId)
      : undefined;

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-8"
    >
      {/* Back link */}
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-[6px] px-2 py-1 text-sm font-medium text-muted transition-colors hover:bg-surface hover:text-ink cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          <span>All collections</span>
        </button>
      </div>

      {/* Colored folder header band (shared layout backdrop from CollectionCard) */}
      <motion.div
        layoutId={`collection-surface-${collection.id}`}
        className="overflow-hidden rounded-[12px] border-[1.5px] border-shadow shadow-[5px_5px_0_0_var(--shadow)]"
        style={{ backgroundColor: color.hex, color: color.onColor }}
      >
        <div className="flex flex-col justify-between gap-5 px-6 py-6 sm:flex-row sm:items-end sm:px-8 sm:py-7">
          <div className="max-w-2xl">
            <div className="mb-2 inline-flex items-center gap-2 rounded-[6px] border border-current/25 bg-black/10 px-2.5 py-1 text-sm">
              <span aria-hidden="true">{collection.emoji}</span>
              <span className="font-mono text-xs uppercase tracking-[0.06em]">
                {collectionPrompts.length}{' '}
                {collectionPrompts.length === 1 ? 'prompt' : 'prompts'}
              </span>
            </div>
            <h1
              id="page-heading"
              tabIndex={-1}
              className="font-serif text-[2.25rem] font-extrabold leading-[1.08] tracking-[-0.03em] outline-none sm:text-[3rem]"
              style={{ fontVariationSettings: '"opsz" 72' }}
            >
              {collection.name}
            </h1>
            {collection.description && (
              <p className="mt-2 text-base leading-relaxed opacity-90">
                {collection.description}
              </p>
            )}
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onEditCollection(collection)}
              className="inline-flex items-center gap-1.5 rounded-[6px] border-[1.5px] border-current/40 bg-black/10 px-3.5 py-2 text-sm font-medium transition-colors hover:bg-black/20 cursor-pointer"
            >
              <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>Edit</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onNewPrompt(
                  activeFolderId === '__all__' || activeFolderId === '__unfiled__'
                    ? null
                    : activeFolderId,
                )
              }
              className="btn-secondary inline-flex items-center gap-2 px-4 py-2 text-sm cursor-pointer"
            >
              <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              <span>Add prompt</span>
            </button>
          </div>
        </div>
      </motion.div>

      {/* Folders as physical tabs across the top (scrollable row on mobile) */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-[1.5px] border-border pb-3">
        <nav
          aria-label="Collection folders"
          className="no-scrollbar flex max-w-full items-center gap-2 overflow-x-auto pb-1"
        >
          <button
            type="button"
            onClick={() => setSelectedFolderId('__all__')}
            aria-current={activeFolderId === '__all__' ? 'true' : undefined}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-[6px] border-[1.5px] px-3.5 py-1.5 text-sm font-medium transition-all cursor-pointer ${
              activeFolderId === '__all__'
                ? 'border-shadow bg-accent text-accent-ink shadow-[2px_2px_0_0_var(--shadow)]'
                : 'border-border bg-surface text-ink hover:border-ink'
            }`}
          >
            <span>All</span>
            <span className="font-mono text-xs opacity-75">
              {collectionPrompts.length}
            </span>
          </button>

          {sortedFolders.map((folder) => {
            const isActive = activeFolderId === folder.id;
            const count = counts.map.get(folder.id) ?? 0;
            return (
              <button
                key={folder.id}
                type="button"
                onClick={() => setSelectedFolderId(folder.id)}
                aria-current={isActive ? 'true' : undefined}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-[6px] border-[1.5px] px-3.5 py-1.5 text-sm font-medium transition-all cursor-pointer ${
                  isActive
                    ? 'border-shadow bg-accent text-accent-ink shadow-[2px_2px_0_0_var(--shadow)]'
                    : 'border-border bg-surface text-ink hover:border-ink'
                }`}
              >
                <span>{folder.name}</span>
                <span className="font-mono text-xs opacity-75">{count}</span>
              </button>
            );
          })}

          {counts.unfiled > 0 && (
            <button
              type="button"
              onClick={() => setSelectedFolderId('__unfiled__')}
              aria-current={activeFolderId === '__unfiled__' ? 'true' : undefined}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-[6px] border-[1.5px] px-3.5 py-1.5 text-sm font-medium transition-all cursor-pointer ${
                activeFolderId === '__unfiled__'
                  ? 'border-shadow bg-accent text-accent-ink shadow-[2px_2px_0_0_var(--shadow)]'
                  : 'border-border bg-surface text-muted hover:border-ink hover:text-ink'
              }`}
            >
              <span>Unfiled</span>
              <span className="font-mono text-xs opacity-75">{counts.unfiled}</span>
            </button>
          )}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          {currentFolder && (
            <button
              type="button"
              onClick={() => {
                onDeleteFolder(currentFolder);
                setSelectedFolderId('__all__');
              }}
              className="btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-muted hover:text-[#A62D2D] cursor-pointer"
              title={`Delete ${currentFolder.name} folder (keeps prompts as unfiled)`}
            >
              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>Remove folder</span>
            </button>
          )}
          <button
            type="button"
            onClick={onNewFolder}
            className="btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs cursor-pointer"
          >
            <FolderPlus className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>New folder</span>
          </button>
        </div>
      </div>

      {/* Prompt cards grid */}
      {visiblePrompts.length === 0 ? (
        <EmptyState
          variant="prompts"
          message="Nothing here yet. Add your first prompt."
          actionLabel="Add prompt"
          onAction={() =>
            onNewPrompt(
              activeFolderId === '__all__' || activeFolderId === '__unfiled__'
                ? null
                : activeFolderId,
            )
          }
        />
      ) : (
        <motion.div
          layout
          className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {visiblePrompts.map((prompt) => (
              <PromptCard
                key={prompt.id}
                prompt={prompt}
                collection={collection}
                folder={prompt.folderId ? folderMap.get(prompt.folderId) : undefined}
                onCopyAction={onCopyAction}
                onEdit={onEditPrompt}
                onDuplicate={onDuplicatePrompt}
                onDelete={onDeletePrompt}
                onToggleFavorite={onToggleFavorite}
                onToggleWorkedWell={onToggleWorkedWell}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </motion.div>
  );
}
