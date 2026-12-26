import { useEffect, useMemo, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Plus, Search, X } from 'lucide-react';
import type { Collection, Folder, Prompt } from '../types';
import { CollectionCard } from './CollectionCard';
import { PromptCard } from './PromptCard';
import { EmptyState } from './EmptyState';

interface HomeViewProps {
  collections: Collection[];
  folders: Folder[];
  prompts: Prompt[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenCollection: (id: string) => void;
  onNewCollection: () => void;
  onEditCollection: (c: Collection) => void;
  onDeleteCollection: (c: Collection) => void;
  onNewPrompt: () => void;
  hasDemo?: boolean;
  onRemoveDemo?: () => void;
  onCopyAction: (p: Prompt) => void | Promise<void>;
  onEditPrompt: (p: Prompt) => void;
  onDuplicatePrompt: (p: Prompt) => void;
  onDeletePrompt: (p: Prompt) => void;
  onToggleFavorite: (id: string) => void;
  onToggleWorkedWell: (id: string) => void;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning.';
  if (hour < 18) return 'Good afternoon.';
  return 'Good evening.';
}

export function HomeView({
  collections,
  folders,
  prompts,
  searchQuery,
  onSearchChange,
  onOpenCollection,
  onNewCollection,
  onEditCollection,
  onDeleteCollection,
  onNewPrompt,
  hasDemo = false,
  onRemoveDemo,
  onCopyAction,
  onEditPrompt,
  onDuplicatePrompt,
  onDeletePrompt,
  onToggleFavorite,
  onToggleWorkedWell,
}: HomeViewProps) {
  const prefersReducedMotion = useReducedMotion();
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key !== '/') return;
      const target = e.target as HTMLElement | null;
      const isEditing =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable;
      if (isEditing) return;
      e.preventDefault();
      searchInputRef.current?.focus();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const collectionMap = useMemo(
    () => new Map(collections.map((c) => [c.id, c])),
    [collections],
  );
  const folderMap = useMemo(
    () => new Map(folders.map((f) => [f.id, f])),
    [folders],
  );

  const statsByCollection = useMemo(() => {
    const map = new Map<string, { count: number; lastUsedAt: number | null }>();
    for (const c of collections) {
      map.set(c.id, { count: 0, lastUsedAt: null });
    }
    for (const p of prompts) {
      const entry = map.get(p.collectionId);
      if (!entry) continue;
      entry.count += 1;
      if (p.lastUsedAt && (!entry.lastUsedAt || p.lastUsedAt > entry.lastUsedAt)) {
        entry.lastUsedAt = p.lastUsedAt;
      }
    }
    return map;
  }, [collections, prompts]);

  const trimmedQuery = searchQuery.trim().toLowerCase();

  const searchResults = useMemo(() => {
    if (!trimmedQuery) return [];
    return prompts
      .filter((p) => {
        const colName = collectionMap.get(p.collectionId)?.name ?? '';
        const haystack = [
          p.title,
          p.text,
          p.notes,
          colName,
          ...p.tags,
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(trimmedQuery);
      })
      .sort((a, b) => {
        if (a.isFavorite !== b.isFavorite) return a.isFavorite ? -1 : 1;
        if (a.workedWell !== b.workedWell) return a.workedWell ? -1 : 1;
        return (b.lastUsedAt ?? 0) - (a.lastUsedAt ?? 0);
      });
  }, [prompts, trimmedQuery, collectionMap]);

  const recentPrompts = useMemo(() => {
    return [...prompts]
      .filter((p) => p.lastUsedAt !== null)
      .sort((a, b) => (b.lastUsedAt ?? 0) - (a.lastUsedAt ?? 0))
      .slice(0, 6);
  }, [prompts]);

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-12"
    >
      {/* Greeting + wide search */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1
              id="page-heading"
              tabIndex={-1}
              className="font-serif text-[2.4rem] font-extrabold leading-[1.06] tracking-[-0.03em] text-ink outline-none sm:text-[3rem]"
              style={{ fontVariationSettings: '"opsz" 72' }}
            >
              {getGreeting()}
            </h1>
            <p className="mt-2 text-base text-muted">
              Pick a series, swap the slots, paste straight into your next take.
            </p>
          </div>

          <button
            type="button"
            onClick={collections.length === 0 ? onNewCollection : onNewPrompt}
            className="btn-primary inline-flex items-center gap-2 px-4 py-2.5 text-sm cursor-pointer"
          >
            <Plus className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
            <span>{collections.length === 0 ? 'New collection' : 'Add prompt'}</span>
          </button>
        </div>

        <div className="relative">
          <label htmlFor="global-search" className="visually-hidden">
            Search all prompts, tags, and notes
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-muted"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <input
            ref={searchInputRef}
            id="global-search"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search prompts, tags, notes, or collections..."
            className="control-box w-full py-3.5 pl-11 pr-20 text-base shadow-[3px_3px_0_0_var(--shadow)]"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute top-1/2 right-3 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-[5px] text-muted hover:bg-bg hover:text-ink cursor-pointer"
            >
              <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </button>
          ) : (
            <kbd
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 right-3.5 hidden -translate-y-1/2 rounded-[4px] border border-border bg-bg px-2 py-0.5 font-mono text-xs text-muted sm:inline-block"
            >
              /
            </kbd>
          )}
        </div>
      </section>

      {/* Active search view */}
      {hasDemo && onRemoveDemo && !trimmedQuery && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[8px] border-[1.5px] border-dashed border-border bg-surface px-4 py-2.5 text-sm">
          <span className="text-muted">
            Showing a sample collection and prompt so you can try swapping slots.
          </span>
          <button
            type="button"
            onClick={onRemoveDemo}
            className="btn-secondary px-3 py-1 text-xs cursor-pointer"
          >
            Remove demo
          </button>
        </div>
      )}

      {trimmedQuery ? (
        <section aria-labelledby="search-results-heading" className="space-y-5">
          <div className="flex items-baseline justify-between gap-4">
            <h2
              id="search-results-heading"
              className="font-serif text-[1.75rem] font-bold tracking-[-0.02em] text-ink"
            >
              Matches
            </h2>
            <span className="font-mono text-xs text-muted">
              {searchResults.length}{' '}
              {searchResults.length === 1 ? 'prompt' : 'prompts'}
            </span>
          </div>

          {searchResults.length === 0 ? (
            <EmptyState
              variant="search"
              message={`Nothing matched "${searchQuery.trim()}". Try a different word or tag.`}
              actionLabel="Clear search"
              onAction={() => onSearchChange('')}
            />
          ) : (
            <motion.div
              layout
              className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
            >
              <AnimatePresence mode="popLayout">
                {searchResults.map((prompt) => (
                  <PromptCard
                    key={prompt.id}
                    prompt={prompt}
                    collection={collectionMap.get(prompt.collectionId)}
                    folder={prompt.folderId ? folderMap.get(prompt.folderId) : undefined}
                    showCollectionLabel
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
        </section>
      ) : (
        <>
          {/* Collections grid */}
          <section aria-labelledby="collections-heading" className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2
                id="collections-heading"
                className="font-serif text-[1.75rem] font-bold leading-tight tracking-[-0.02em] text-ink"
              >
                Collections
              </h2>
              <button
                type="button"
                onClick={onNewCollection}
                className="btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2 text-sm cursor-pointer"
              >
                <Plus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>New collection</span>
              </button>
            </div>

            {collections.length === 0 ? (
              <EmptyState
                variant="collections"
                message="No collections yet. Make a folder for your first series."
                actionLabel="New collection"
                onAction={onNewCollection}
              />
            ) : (
              <motion.div
                layout
                className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3"
              >
                <AnimatePresence mode="popLayout">
                  {collections.map((collection) => {
                    const stats = statsByCollection.get(collection.id) ?? {
                      count: 0,
                      lastUsedAt: null,
                    };
                    return (
                      <CollectionCard
                        key={collection.id}
                        collection={collection}
                        promptCount={stats.count}
                        lastUsedAt={stats.lastUsedAt}
                        onOpen={onOpenCollection}
                        onEdit={onEditCollection}
                        onDelete={onDeleteCollection}
                      />
                    );
                  })}
                </AnimatePresence>
              </motion.div>
            )}
          </section>

          {/* Recently used row */}
          <section aria-labelledby="recent-heading" className="space-y-5">
            <div className="flex items-baseline justify-between gap-4">
              <h2
                id="recent-heading"
                className="font-serif text-[1.75rem] font-bold leading-tight tracking-[-0.02em] text-ink"
              >
                Recently used
              </h2>
              {recentPrompts.length > 0 && (
                <span className="font-mono text-xs text-muted">
                  Ready to remix
                </span>
              )}
            </div>

            {recentPrompts.length === 0 ? (
              <EmptyState
                variant="prompts"
                message={
                  collections.length === 0
                    ? 'Nothing here yet. Once you add and copy prompts, your recents show up here.'
                    : "Nothing here yet. Copy a prompt and it'll show up right here."
                }
                actionLabel={collections.length === 0 ? 'New collection' : 'Add prompt'}
                onAction={collections.length === 0 ? onNewCollection : onNewPrompt}
              />
            ) : (
              <motion.div
                layout
                className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
              >
                <AnimatePresence mode="popLayout">
                  {recentPrompts.map((prompt) => (
                    <PromptCard
                      key={prompt.id}
                      prompt={prompt}
                      collection={collectionMap.get(prompt.collectionId)}
                      folder={prompt.folderId ? folderMap.get(prompt.folderId) : undefined}
                      showCollectionLabel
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
          </section>
        </>
      )}
    </motion.div>
  );
}
