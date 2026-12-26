import { useEffect, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';

interface FolderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialName?: string;
  onSave: (name: string) => void;
}

export function FolderDialog({
  open,
  onOpenChange,
  initialName = '',
  onSave,
}: FolderDialogProps) {
  const prefersReducedMotion = useReducedMotion();
  const [name, setName] = useState(initialName);

  useEffect(() => {
    if (open) setName(initialName);
  }, [open, initialName]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave(name.trim());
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
                className="fixed inset-0 z-40 bg-[#1F1B16]/55"
              />
            </Dialog.Overlay>
            <Dialog.Content asChild>
              <motion.div
                initial={
                  prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.96 }
                }
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={
                  prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.96 }
                }
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="fixed inset-x-0 bottom-0 z-50 rounded-t-[14px] border-[1.5px] border-shadow bg-surface shadow-[0_-4px_0_0_var(--shadow)] sm:inset-auto sm:top-1/2 sm:left-1/2 sm:w-[min(380px,calc(100vw-2rem))] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-[10px] sm:shadow-[6px_6px_0_0_var(--shadow)]"
              >
                <div className="flex items-center justify-between border-b-[1.5px] border-border px-5 py-3.5">
                  <Dialog.Title className="font-serif text-lg font-bold text-ink">
                    {initialName ? 'Rename folder' : 'New folder'}
                  </Dialog.Title>
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      aria-label="Close folder dialog"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-muted hover:bg-bg hover:text-ink cursor-pointer"
                    >
                      <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                    </button>
                  </Dialog.Close>
                </div>

                <Dialog.Description className="sr-only">
                  Enter a name for the folder tab inside this collection.
                </Dialog.Description>

                <form onSubmit={handleSubmit} className="space-y-4 px-5 py-4">
                  <div>
                    <label
                      htmlFor="folder-name-input"
                      className="mb-1 block text-xs font-semibold uppercase tracking-[0.06em] text-muted"
                    >
                      Folder name
                    </label>
                    <input
                      id="folder-name-input"
                      type="text"
                      required
                      autoFocus
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Outfits"
                      className="control-box w-full px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Dialog.Close asChild>
                      <button
                        type="button"
                        className="btn-secondary px-3.5 py-2 text-sm cursor-pointer"
                      >
                        Cancel
                      </button>
                    </Dialog.Close>
                    <button type="submit" className="btn-primary px-4 py-2 text-sm cursor-pointer">
                      {initialName ? 'Save' : 'Create folder'}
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
