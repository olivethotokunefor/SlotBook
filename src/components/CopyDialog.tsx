import { useEffect, useMemo, useRef, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Bookmark, X } from 'lucide-react';
import type { Collection, Prompt, SlotValueRecord } from '../types';
import { getCollectionColor } from '../types';
import { extractSlots, fillPromptSlots } from '../utils/slots';
import { HighlightedPrompt } from './HighlightedPrompt';
import { CopyButton } from './CopyButton';

interface CopyDialogProps {
  prompt: Prompt | null;
  collection?: Collection;
  slotValues: Record<string, SlotValueRecord>;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirmCopy: (
    prompt: Prompt,
    values: Record<string, string>,
    filledText: string,
  ) => Promise<void>;
  onToggleFavoriteSlotValue: (slotKey: string, label: string, value: string) => void;
}

export function CopyDialog({
  prompt,
  collection,
  slotValues,
  open,
  onOpenChange,
  onConfirmCopy,
  onToggleFavoriteSlotValue,
}: CopyDialogProps) {
  const prefersReducedMotion = useReducedMotion();
  const [draftValues, setDraftValues] = useState<Record<string, string>>({});
  const [focusedSlotKey, setFocusedSlotKey] = useState<string | null>(null);
  const [changedSlotKey, setChangedSlotKey] = useState<string | null>(null);
  const changedTimerRef = useRef<number | null>(null);
  const firstInputRef = useRef<HTMLInputElement | null>(null);

  const slots = useMemo(
    () => (prompt ? extractSlots(prompt.text) : []),
    [prompt],
  );
  const color = collection ? getCollectionColor(collection.color) : null;

  useEffect(() => {
    if (!open || !prompt) return;
    const initial: Record<string, string> = {};
    for (const slot of extractSlots(prompt.text)) {
      initial[slot.key] = slotValues[slot.key]?.lastValue ?? '';
    }
    setDraftValues(initial);
    setFocusedSlotKey(null);
    setChangedSlotKey(null);
  }, [open, prompt, slotValues]);

  useEffect(() => {
    return () => {
      if (changedTimerRef.current) window.clearTimeout(changedTimerRef.current);
    };
  }, []);

  const updateSlot = (slotKey: string, nextValue: string) => {
    setDraftValues((prev) => ({ ...prev, [slotKey]: nextValue }));
    setChangedSlotKey(slotKey);
    if (changedTimerRef.current) window.clearTimeout(changedTimerRef.current);
    changedTimerRef.current = window.setTimeout(() => {
      setChangedSlotKey(null);
    }, 360);
  };

  const missingSlots = slots.filter((slot) => !draftValues[slot.key]?.trim());
  const filledText = prompt ? fillPromptSlots(prompt.text, draftValues) : '';

  const triggerCopy = async () => {
    if (!prompt) return;
    await onConfirmCopy(prompt, draftValues, filledText);
    window.setTimeout(() => {
      onOpenChange(false);
    }, 620);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      void triggerCopy();
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && prompt && (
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

            <Dialog.Content
              asChild
              onOpenAutoFocus={(e) => {
                e.preventDefault();
                firstInputRef.current?.focus();
              }}
              onKeyDown={handleKeyDown}
            >
              <motion.div
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: 24, scale: 0.96 }
                }
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: 18, scale: 0.96 }
                }
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="fixed inset-x-0 bottom-0 z-50 flex max-h-[90dvh] flex-col rounded-t-[14px] border-[1.5px] border-shadow bg-surface shadow-[0_-4px_0_0_var(--shadow)] sm:inset-auto sm:top-1/2 sm:left-1/2 sm:w-[min(720px,calc(100vw-2rem))] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-[10px] sm:shadow-[6px_6px_0_0_var(--shadow)]"
              >
                {/* Header */}
                <div
                  className="flex items-start justify-between gap-4 border-b-[1.5px] border-shadow px-5 py-4 sm:rounded-t-[8px]"
                  style={
                    color
                      ? { backgroundColor: color.hex, color: color.onColor }
                      : { backgroundColor: 'var(--bg)' }
                  }
                >
                  <div className="min-w-0">
                    <p className="font-mono text-[0.72rem] uppercase tracking-[0.08em] opacity-85">
                      {collection?.name ?? 'Prompt'} · Fill slots
                    </p>
                    <Dialog.Title className="mt-0.5 truncate font-serif text-xl font-bold leading-tight sm:text-2xl">
                      {prompt.title}
                    </Dialog.Title>
                  </div>

                  <Dialog.Close asChild>
                    <button
                      type="button"
                      aria-label="Close copy dialog"
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] border border-current/25 transition-colors hover:bg-black/15 cursor-pointer"
                    >
                      <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                    </button>
                  </Dialog.Close>
                </div>

                {/* Body */}
                <div className="custom-scroll flex-1 overflow-y-auto px-5 py-5">
                  <Dialog.Description className="sr-only">
                    Fill in each variable slot to preview and copy the finished prompt.
                  </Dialog.Description>

                  <div className="grid gap-6 md:grid-cols-[1.05fr_0.95fr]">
                    {/* Slot form */}
                    <div className="space-y-4">
                      {slots.map((slot, index) => {
                        const record = slotValues[slot.key];
                        const val = draftValues[slot.key] ?? '';
                        const isSavedFavorite =
                          Boolean(val.trim()) &&
                          (record?.favorites.includes(val.trim()) ?? false);
                        const suggestions = Array.from(
                          new Set([
                            ...(record?.favorites ?? []),
                            ...(record?.recents ?? []),
                          ]),
                        );

                        return (
                          <div key={slot.key} className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <label
                                htmlFor={`slot-input-${slot.key}`}
                                className="font-mono text-xs font-semibold text-ink"
                              >
                                {`{{${slot.label}}}`}
                              </label>
                              <button
                                type="button"
                                disabled={!val.trim()}
                                onClick={() =>
                                  onToggleFavoriteSlotValue(slot.key, slot.label, val.trim())
                                }
                                title={
                                  isSavedFavorite
                                    ? 'Remove saved value'
                                    : 'Save value for next time'
                                }
                                className="inline-flex items-center gap-1 rounded-[4px] px-1.5 py-0.5 font-mono text-[0.7rem] text-muted transition-colors hover:bg-bg hover:text-ink disabled:opacity-40 cursor-pointer"
                              >
                                <Bookmark
                                  className="h-3 w-3"
                                  strokeWidth={1.75}
                                  fill={isSavedFavorite ? 'var(--accent)' : 'none'}
                                  color={isSavedFavorite ? 'var(--accent)' : 'currentColor'}
                                  aria-hidden="true"
                                />
                                <span>{isSavedFavorite ? 'Saved' : 'Save'}</span>
                              </button>
                            </div>

                            <input
                              ref={index === 0 ? firstInputRef : undefined}
                              id={`slot-input-${slot.key}`}
                              type="text"
                              value={val}
                              onFocus={() => setFocusedSlotKey(slot.key)}
                              onBlur={() =>
                                setFocusedSlotKey((cur) => (cur === slot.key ? null : cur))
                              }
                              onChange={(e) => updateSlot(slot.key, e.target.value)}
                              placeholder={`Enter ${slot.label}...`}
                              className="control-box w-full px-3 py-2 text-sm"
                            />

                            {suggestions.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 pt-0.5">
                                {suggestions.slice(0, 5).map((item) => {
                                  const selected = val.trim() === item;
                                  return (
                                    <button
                                      key={item}
                                      type="button"
                                      onClick={() => updateSlot(slot.key, item)}
                                      className={`max-w-full truncate rounded-[4px] border px-2 py-0.5 text-left text-xs transition-colors cursor-pointer ${
                                        selected
                                          ? 'border-shadow bg-accent font-medium text-accent-ink'
                                          : 'border-border bg-bg text-muted hover:border-ink hover:text-ink'
                                      }`}
                                      title={item}
                                    >
                                      {item}
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Live preview */}
                    <div className="flex flex-col">
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold uppercase tracking-[0.06em] text-muted">
                          Live preview
                        </span>
                        {missingSlots.length > 0 && (
                          <span className="font-mono text-[0.7rem] text-accent">
                            {missingSlots.length} unfilled
                          </span>
                        )}
                      </div>
                      <div className="flex-1 rounded-[8px] border-[1.5px] border-border bg-bg p-4">
                        <HighlightedPrompt
                          text={prompt.text}
                          values={draftValues}
                          focusedSlotKey={focusedSlotKey}
                          changedSlotKey={changedSlotKey}
                        />
                      </div>
                      {prompt.notes && (
                        <p className="mt-3 rounded-[6px] border border-border bg-surface px-3 py-2 text-xs text-muted">
                          <span className="font-semibold text-ink">Note: </span>
                          {prompt.notes}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t-[1.5px] border-border bg-bg/70 px-5 py-3.5 sm:rounded-b-[9px]">
                  <span className="hidden font-mono text-[0.72rem] text-muted sm:inline">
                    Tip: Ctrl/⌘ + Enter copies fast
                  </span>
                  <div className="flex w-full items-center justify-end gap-2.5 sm:w-auto">
                    <Dialog.Close asChild>
                      <button
                        type="button"
                        className="btn-secondary px-4 py-2 text-sm cursor-pointer"
                      >
                        Cancel
                      </button>
                    </Dialog.Close>
                    <CopyButton
                      label={missingSlots.length > 0 ? 'Copy anyway' : 'Copy prompt'}
                      confettiColor={color?.hex ?? '#C2501E'}
                      onCopy={triggerCopy}
                    />
                  </div>
                </div>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
