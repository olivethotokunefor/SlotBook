import { useEffect, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import type { Collection, CollectionColorId } from '../types';
import { COLLECTION_COLORS } from '../types';

interface CollectionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  collection: Collection | null;
  onSave: (draft: {
    id?: string;
    name: string;
    emoji: string;
    color: CollectionColorId;
    description: string;
  }) => void;
}

const EMOJI_CHOICES = ['🎬', '🎞️', '☕', '📸', '🎭', '🌿', '🎧', '🗂️', '🏙️', '✍️', '🧸', '📼'];

export function CollectionDialog({
  open,
  onOpenChange,
  collection,
  onSave,
}: CollectionDialogProps) {
  const prefersReducedMotion = useReducedMotion();
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('🎬');
  const [color, setColor] = useState<CollectionColorId>('green');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (!open) return;
    if (collection) {
      setName(collection.name);
      setEmoji(collection.emoji);
      setColor(collection.color);
      setDescription(collection.description);
    } else {
      setName('');
      setEmoji('🎬');
      setColor('green');
      setDescription('');
    }
  }, [open, collection]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({
      id: collection?.id,
      name: name.trim(),
      emoji: emoji.trim() || '📁',
      color,
      description: description.trim(),
    });
    onOpenChange(false);
  };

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
                transition={{ duration: 0.16 }}
                className="fixed inset-0 z-40 bg-[#1F1B16]/55"
              />
            </Dialog.Overlay>

            <Dialog.Content asChild>
              <motion.div
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: 18, scale: 0.96 }
                }
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: 12, scale: 0.96 }
                }
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="fixed inset-x-0 bottom-0 z-50 rounded-t-[14px] border-[1.5px] border-shadow bg-surface shadow-[0_-4px_0_0_var(--shadow)] sm:inset-auto sm:top-1/2 sm:left-1/2 sm:w-[min(480px,calc(100vw-2rem))] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-[10px] sm:shadow-[6px_6px_0_0_var(--shadow)]"
              >
                <div className="flex items-center justify-between border-b-[1.5px] border-border px-5 py-4">
                  <Dialog.Title className="font-serif text-xl font-bold text-ink">
                    {collection ? 'Edit collection' : 'New collection'}
                  </Dialog.Title>
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      aria-label="Close collection dialog"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-muted hover:bg-bg hover:text-ink cursor-pointer"
                    >
                      <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                    </button>
                  </Dialog.Close>
                </div>

                <Dialog.Description className="sr-only">
                  Name your show or series, choose a folder tab emoji, and pick a flat cover color.
                </Dialog.Description>

                <form onSubmit={handleSubmit} className="space-y-4 px-5 py-5">
                  <div>
                    <label
                      htmlFor="collection-name"
                      className="mb-1 block text-xs font-semibold uppercase tracking-[0.06em] text-muted"
                    >
                      Series name
                    </label>
                    <input
                      id="collection-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Liv and Dre"
                      className="control-box w-full px-3 py-2 text-base"
                    />
                  </div>

                  <div>
                    <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.06em] text-muted">
                      Tab emoji
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {EMOJI_CHOICES.map((choice) => (
                        <button
                          key={choice}
                          type="button"
                          onClick={() => setEmoji(choice)}
                          aria-label={`Choose emoji ${choice}`}
                          aria-pressed={emoji === choice}
                          className={`flex h-9 w-9 items-center justify-center rounded-[6px] border-[1.5px] text-base transition-colors cursor-pointer ${
                            emoji === choice
                              ? 'border-shadow bg-bg shadow-[2px_2px_0_0_var(--shadow)]'
                              : 'border-border bg-surface hover:border-ink'
                          }`}
                        >
                          {choice}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.06em] text-muted">
                      Folder color
                    </span>
                    <div className="grid grid-cols-6 gap-2">
                      {COLLECTION_COLORS.map((swatch) => (
                        <button
                          key={swatch.id}
                          type="button"
                          onClick={() => setColor(swatch.id)}
                          aria-label={swatch.label}
                          aria-pressed={color === swatch.id}
                          title={swatch.label}
                          className={`h-9 rounded-[6px] border-[1.5px] transition-transform cursor-pointer ${
                            color === swatch.id
                              ? 'border-shadow scale-105 shadow-[2px_2px_0_0_var(--shadow)] outline-2 outline-accent outline-offset-2'
                              : 'border-shadow/40 hover:scale-105'
                          }`}
                          style={{ backgroundColor: swatch.hex }}
                        />
                      ))}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="collection-desc"
                      className="mb-1 block text-xs font-semibold uppercase tracking-[0.06em] text-muted"
                    >
                      Short note about the show
                    </label>
                    <textarea
                      id="collection-desc"
                      rows={2}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Tone, camera style, recurring setting..."
                      className="control-box w-full resize-none px-3 py-2 text-sm"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2.5 pt-2">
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
                      {collection ? 'Save' : 'New collection'}
                    </button>
                  </div>
                </form>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
