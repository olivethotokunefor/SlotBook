import { useEffect, useRef, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { History, RotateCcw, X } from 'lucide-react';
import type { Collection, Folder, Prompt } from '../types';
import { extractSlots, formatRelativeTime } from '../utils/slots';
import { HighlightedPrompt } from './HighlightedPrompt';

interface PromptEditorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Existing prompt to edit, or null when creating new. */
  prompt: Prompt | null;
  collections: Collection[];
  folders: Folder[];
  defaultCollectionId: string;
  defaultFolderId: string | null;
  onSave: (draft: {
    id?: string;
    title: string;
    collectionId: string;
    folderId: string | null;
    text: string;
    tags: string[];
    notes: string;
    isFavorite: boolean;
    workedWell: boolean;
  }) => void;
  onRestoreVersion?: (promptId: string, versionText: string) => void;
}

export function PromptEditorDialog({
  open,
  onOpenChange,
  prompt,
  collections,
  folders,
  defaultCollectionId,
  defaultFolderId,
  onSave,
  onRestoreVersion,
}: PromptEditorDialogProps) {
  const prefersReducedMotion = useReducedMotion();
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const [title, setTitle] = useState('');
  const [collectionId, setCollectionId] = useState(defaultCollectionId);
  const [folderId, setFolderId] = useState<string>('__none__');
  const [text, setText] = useState('');
  const [tagsRaw, setTagsRaw] = useState('');
  const [notes, setNotes] = useState('');
  const [isFavorite, setIsFavorite] = useState(false);
  const [workedWell, setWorkedWell] = useState(false);
  const [activeTab, setActiveTab] = useState<'edit' | 'history'>('edit');

  useEffect(() => {
    if (!open) return;
    setActiveTab('edit');
    if (prompt) {
      setTitle(prompt.title);
      setCollectionId(prompt.collectionId);
      setFolderId(prompt.folderId ?? '__none__');
      setText(prompt.text);
      setTagsRaw(prompt.tags.join(', '));
      setNotes(prompt.notes);
      setIsFavorite(prompt.isFavorite);
      setWorkedWell(prompt.workedWell);
    } else {
      setTitle('');
      setCollectionId(defaultCollectionId || collections[0]?.id || '');
      setFolderId(defaultFolderId ?? '__none__');
      setText('');
      setTagsRaw('');
      setNotes('');
      setIsFavorite(false);
      setWorkedWell(false);
    }
  }, [open, prompt, defaultCollectionId, defaultFolderId, collections]);

  const collectionFolders = folders
    .filter((f) => f.collectionId === collectionId)
    .sort((a, b) => a.order - b.order);

  const detectedSlots = extractSlots(text);

  const insertSlotToken = (token = '{{slot}}') => {
    const el = textareaRef.current;
    if (!el) {
      setText((t) => `${t}${t && !t.endsWith(' ') ? ' ' : ''}${token}`);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const next = `${text.slice(0, start)}${token}${text.slice(end)}`;
    setText(next);
    window.requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + 2, start + token.length - 2);
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !text.trim() || !collectionId) return;
    const tags = tagsRaw
      .split(',')
      .map((t) => t.trim().toLowerCase().replace(/^#/, ''))
      .filter(Boolean);

    onSave({
      id: prompt?.id,
      title: title.trim(),
      collectionId,
      folderId: folderId === '__none__' ? null : folderId,
      text: text.trim(),
      tags: Array.from(new Set(tags)),
      notes: notes.trim(),
      isFavorite,
      workedWell,
    });
    onOpenChange(false);
  };

  const versions = prompt?.versions ?? [];

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="fixed inset-0 z-40 bg-[#1F1B16]/55"
              />
            </Dialog.Overlay>

            <Dialog.Content asChild>
              <motion.div
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: 20, scale: 0.97 }
                }
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: 16, scale: 0.97 }
                }
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="fixed inset-x-0 bottom-0 z-50 flex max-h-[92dvh] flex-col rounded-t-[14px] border-[1.5px] border-shadow bg-surface shadow-[0_-4px_0_0_var(--shadow)] sm:inset-auto sm:top-1/2 sm:left-1/2 sm:w-[min(780px,calc(100vw-2rem))] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-[10px] sm:shadow-[6px_6px_0_0_var(--shadow)]"
              >
                {/* Header */}
                <div className="flex items-center justify-between gap-4 border-b-[1.5px] border-border px-5 py-4">
                  <div className="flex items-center gap-4">
                    <Dialog.Title className="font-serif text-xl font-bold text-ink sm:text-2xl">
                      {prompt ? 'Edit prompt' : 'New prompt'}
                    </Dialog.Title>

                    {prompt && (
                      <div className="flex rounded-[6px] border border-border bg-bg p-0.5 text-xs">
                        <button
                          type="button"
                          onClick={() => setActiveTab('edit')}
                          className={`rounded-[4px] px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                            activeTab === 'edit'
                              ? 'bg-surface text-ink shadow-[1px_1px_0_0_var(--shadow)]'
                              : 'text-muted hover:text-ink'
                          }`}
                        >
                          Write
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveTab('history')}
                          className={`inline-flex items-center gap-1 rounded-[4px] px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                            activeTab === 'history'
                              ? 'bg-surface text-ink shadow-[1px_1px_0_0_var(--shadow)]'
                              : 'text-muted hover:text-ink'
                          }`}
                        >
                          <History className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                          <span>History ({versions.length})</span>
                        </button>
                      </div>
                    )}
                  </div>

                  <Dialog.Close asChild>
                    <button
                      type="button"
                      aria-label="Close prompt editor"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-muted hover:bg-bg hover:text-ink cursor-pointer"
                    >
                      <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                    </button>
                  </Dialog.Close>
                </div>

                <Dialog.Description className="sr-only">
                  Write or edit a reusable prompt template using double curly braces for slots.
                </Dialog.Description>

                {activeTab === 'history' && prompt ? (
                  <div className="custom-scroll flex-1 overflow-y-auto px-5 py-5">
                    {versions.length === 0 ? (
                      <p className="rounded-[8px] border border-dashed border-border bg-bg px-4 py-10 text-center text-sm text-muted">
                        No older versions yet. Every time you save a text change, the previous copy lands here.
                      </p>
                    ) : (
                      <ul className="space-y-3">
                        {[...versions].reverse().map((ver) => (
                          <li
                            key={ver.id}
                            className="rounded-[8px] border-[1.5px] border-border bg-bg p-4"
                          >
                            <div className="mb-2 flex items-center justify-between gap-2">
                              <span className="font-mono text-xs text-muted">
                                Saved {formatRelativeTime(ver.savedAt)}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  setText(ver.text);
                                  onRestoreVersion?.(prompt.id, ver.text);
                                  setActiveTab('edit');
                                }}
                                className="btn-secondary inline-flex items-center gap-1.5 px-2.5 py-1 text-xs cursor-pointer"
                              >
                                <RotateCcw className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                                <span>Restore</span>
                              </button>
                            </div>
                            <HighlightedPrompt text={ver.text} />
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
                    <div className="custom-scroll flex-1 space-y-4 overflow-y-auto px-5 py-5">
                      <div>
                        <label
                          htmlFor="prompt-title"
                          className="mb-1 block text-xs font-semibold uppercase tracking-[0.06em] text-muted"
                        >
                          Title
                        </label>
                        <input
                          id="prompt-title"
                          type="text"
                          required
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          placeholder="e.g. Mirror selfie outfit check"
                          className="control-box w-full px-3 py-2.5 text-base font-medium"
                        />
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="prompt-collection"
                            className="mb-1 block text-xs font-semibold uppercase tracking-[0.06em] text-muted"
                          >
                            Collection
                          </label>
                          <select
                            id="prompt-collection"
                            value={collectionId}
                            onChange={(e) => {
                              setCollectionId(e.target.value);
                              setFolderId('__none__');
                            }}
                            className="control-box w-full px-3 py-2 text-sm"
                          >
                            {collections.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.emoji} {c.name}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label
                            htmlFor="prompt-folder"
                            className="mb-1 block text-xs font-semibold uppercase tracking-[0.06em] text-muted"
                          >
                            Folder
                          </label>
                          <select
                            id="prompt-folder"
                            value={folderId}
                            onChange={(e) => setFolderId(e.target.value)}
                            className="control-box w-full px-3 py-2 text-sm"
                          >
                            <option value="__none__">Unfiled</option>
                            {collectionFolders.map((f) => (
                              <option key={f.id} value={f.id}>
                                {f.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Prompt text + live chip preview */}
                      <div>
                        <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                          <label
                            htmlFor="prompt-text"
                            className="text-xs font-semibold uppercase tracking-[0.06em] text-muted"
                          >
                            Prompt text
                          </label>
                          <button
                            type="button"
                            onClick={() => insertSlotToken('{{outfit}}')}
                            className="rounded-[4px] border border-border bg-bg px-2 py-0.5 font-mono text-[0.7rem] text-ink hover:border-accent hover:text-accent cursor-pointer"
                          >
                            + Insert {'{{slot}}'}
                          </button>
                        </div>

                        <textarea
                          ref={textareaRef}
                          id="prompt-text"
                          required
                          rows={5}
                          value={text}
                          onChange={(e) => setText(e.target.value)}
                          placeholder="Write your prompt with {{outfit}} or {{location}} slots..."
                          className="control-box w-full resize-y px-3 py-2.5 font-mono text-[0.84rem] leading-relaxed"
                        />

                        {text.trim() && (
                          <div className="mt-2 rounded-[6px] border border-border bg-bg p-3">
                            <div className="mb-1 flex items-center justify-between">
                              <span className="font-mono text-[0.68rem] uppercase tracking-[0.06em] text-muted">
                                Slot preview
                              </span>
                              <span className="font-mono text-[0.68rem] text-muted">
                                {detectedSlots.length}{' '}
                                {detectedSlots.length === 1 ? 'slot' : 'slots'}
                              </span>
                            </div>
                            <HighlightedPrompt text={text} />
                          </div>
                        )}
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="prompt-tags"
                            className="mb-1 block text-xs font-semibold uppercase tracking-[0.06em] text-muted"
                          >
                            Tags (comma separated)
                          </label>
                          <input
                            id="prompt-tags"
                            type="text"
                            value={tagsRaw}
                            onChange={(e) => setTagsRaw(e.target.value)}
                            placeholder="mirror, vertical, flow"
                            className="control-box w-full px-3 py-2 text-sm"
                          />
                        </div>

                        <div className="flex items-end gap-4 pb-1.5">
                          <label className="inline-flex items-center gap-2 text-sm text-ink cursor-pointer">
                            <input
                              type="checkbox"
                              checked={isFavorite}
                              onChange={(e) => setIsFavorite(e.target.checked)}
                              className="h-4 w-4"
                            />
                            <span>Favorite</span>
                          </label>

                          <label className="inline-flex items-center gap-2 text-sm text-ink cursor-pointer">
                            <input
                              type="checkbox"
                              checked={workedWell}
                              onChange={(e) => setWorkedWell(e.target.checked)}
                              className="h-4 w-4"
                            />
                            <span>Worked well</span>
                          </label>
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="prompt-notes"
                          className="mb-1 block text-xs font-semibold uppercase tracking-[0.06em] text-muted"
                        >
                          Notes (what worked)
                        </label>
                        <textarea
                          id="prompt-notes"
                          rows={2}
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder="Camera quirks, duration tips, words to keep..."
                          className="control-box w-full resize-y px-3 py-2 text-sm"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2.5 border-t-[1.5px] border-border bg-bg/70 px-5 py-3.5 sm:rounded-b-[9px]">
                      <Dialog.Close asChild>
                        <button
                          type="button"
                          className="btn-secondary px-4 py-2 text-sm cursor-pointer"
                        >
                          Cancel
                        </button>
                      </Dialog.Close>
                      <button
                        type="submit"
                        className="btn-primary px-5 py-2 text-sm cursor-pointer"
                      >
                        {prompt ? 'Save changes' : 'Add prompt'}
                      </button>
                    </div>
                  </form>
                )}
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
