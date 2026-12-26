import { motion, useReducedMotion } from 'framer-motion';
import {
  Check,
  Copy as CopyIcon,
  Layers,
  MoreHorizontal,
  Pencil,
  Star,
  Trash2,
} from 'lucide-react';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import type { Collection, Folder, Prompt } from '../types';
import { getCollectionColor } from '../types';
import { extractSlots, formatRelativeTime } from '../utils/slots';
import { HighlightedPrompt } from './HighlightedPrompt';
import { CopyButton } from './CopyButton';

interface PromptCardProps {
  prompt: Prompt;
  collection?: Collection;
  folder?: Folder;
  showCollectionLabel?: boolean;
  onCopyAction: (prompt: Prompt) => void | Promise<void>;
  onEdit: (prompt: Prompt) => void;
  onDuplicate: (prompt: Prompt) => void;
  onDelete: (prompt: Prompt) => void;
  onToggleFavorite: (promptId: string) => void;
  onToggleWorkedWell: (promptId: string) => void;
}

export function PromptCard({
  prompt,
  collection,
  folder,
  showCollectionLabel = false,
  onCopyAction,
  onEdit,
  onDuplicate,
  onDelete,
  onToggleFavorite,
  onToggleWorkedWell,
}: PromptCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const color = collection ? getCollectionColor(collection.color) : null;
  const slots = extractSlots(prompt.text);
  const hasSlots = slots.length > 0;

  return (
    <motion.article
      layout
      initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
      whileHover={prefersReducedMotion ? undefined : { y: -4 }}
      whileTap={prefersReducedMotion ? undefined : { y: 1 }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
      className="card-paper card-paper-hover relative flex h-full flex-col p-5"
    >
      {/* Top row: dot/meta + favorite + worked stamp */}
      <div className="mb-3 flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          {color && (
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full border border-shadow"
              style={{ backgroundColor: color.hex }}
              title={collection?.name}
            />
          )}
          <span className="truncate font-mono text-[0.72rem] uppercase tracking-[0.06em] text-muted">
            {showCollectionLabel && collection ? collection.name : folder?.name ?? 'Unfiled'}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {prompt.workedWell && (
            <span className="worked-stamp mr-1" aria-label="Marked as worked well">
              worked
            </span>
          )}

          <button
            type="button"
            onClick={() => onToggleFavorite(prompt.id)}
            aria-label={prompt.isFavorite ? 'Remove from favorites' : 'Pin as favorite'}
            aria-pressed={prompt.isFavorite}
            className="inline-flex h-7 w-7 items-center justify-center rounded-[5px] text-muted transition-colors hover:bg-bg hover:text-ink cursor-pointer"
          >
            <motion.span
              key={prompt.isFavorite ? 'fav-on' : 'fav-off'}
              initial={prefersReducedMotion ? false : { scale: 0.7 }}
              animate={{ scale: 1 }}
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : { type: 'spring', stiffness: 460, damping: 18 }
              }
              className="inline-flex"
            >
              <Star
                className="h-4 w-4"
                strokeWidth={1.75}
                fill={prompt.isFavorite ? 'var(--accent)' : 'none'}
                color={prompt.isFavorite ? 'var(--accent)' : 'currentColor'}
                aria-hidden="true"
              />
            </motion.span>
          </button>

          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <button
                type="button"
                aria-label={`More actions for ${prompt.title}`}
                className="inline-flex h-7 w-7 items-center justify-center rounded-[5px] text-muted transition-colors hover:bg-bg hover:text-ink cursor-pointer"
              >
                <MoreHorizontal className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content
                align="end"
                sideOffset={6}
                className="z-50 min-w-[175px] rounded-[8px] border-[1.5px] border-shadow bg-surface p-1.5 shadow-[4px_4px_0_0_var(--shadow)]"
              >
                <DropdownMenu.Item
                  onSelect={() => onEdit(prompt)}
                  className="flex items-center gap-2 rounded-[5px] px-2.5 py-2 text-sm text-ink outline-none cursor-pointer data-[highlighted]:bg-bg"
                >
                  <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  <span>Edit prompt</span>
                </DropdownMenu.Item>
                <DropdownMenu.Item
                  onSelect={() => onDuplicate(prompt)}
                  className="flex items-center gap-2 rounded-[5px] px-2.5 py-2 text-sm text-ink outline-none cursor-pointer data-[highlighted]:bg-bg"
                >
                  <CopyIcon className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  <span>Duplicate</span>
                </DropdownMenu.Item>
                <DropdownMenu.Item
                  onSelect={() => onToggleWorkedWell(prompt.id)}
                  className="flex items-center gap-2 rounded-[5px] px-2.5 py-2 text-sm text-ink outline-none cursor-pointer data-[highlighted]:bg-bg"
                >
                  <Check className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  <span>{prompt.workedWell ? 'Unmark worked' : 'Mark as worked'}</span>
                </DropdownMenu.Item>
                <DropdownMenu.Separator className="my-1 h-px bg-border" />
                <DropdownMenu.Item
                  onSelect={() => onDelete(prompt)}
                  className="flex items-center gap-2 rounded-[5px] px-2.5 py-2 text-sm text-[#A62D2D] outline-none cursor-pointer data-[highlighted]:bg-bg"
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  <span>Delete</span>
                </DropdownMenu.Item>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        </div>
      </div>

      {/* Title (clicking opens editor) */}
      <button
        type="button"
        onClick={() => onEdit(prompt)}
        className="mb-2 text-left font-serif text-[1.2rem] font-bold leading-snug text-ink hover:text-accent transition-colors cursor-pointer"
        style={{ fontVariationSettings: '"opsz" 24' }}
      >
        {prompt.title}
      </button>

      {/* Monospace prompt body with slot chips */}
      <div
        onClick={() => onEdit(prompt)}
        className="mb-4 flex-1 cursor-pointer rounded-[6px] border border-border bg-bg/65 p-3"
      >
        <HighlightedPrompt text={prompt.text} lineClamp={4} />
      </div>

      {/* Tags */}
      {prompt.tags.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-1.5">
          {prompt.tags.slice(0, 4).map((tag) => (
            <span
              key={tag}
              className="rounded-[4px] border border-border bg-bg px-2 py-0.5 font-mono text-[0.7rem] text-muted"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      {/* Footer row */}
      <div className="mt-auto flex items-center justify-between gap-2 border-t border-border pt-3.5">
        <div className="flex min-w-0 items-center gap-2 text-xs text-muted">
          {hasSlots && (
            <span
              className="inline-flex items-center gap-1 font-mono text-[0.72rem] text-ink"
              title={`${slots.length} fill-in ${slots.length === 1 ? 'slot' : 'slots'}`}
            >
              <Layers className="h-3.5 w-3.5 text-accent" strokeWidth={1.75} aria-hidden="true" />
              {slots.length}
            </span>
          )}
          <span className="truncate font-mono text-[0.72rem]">
            {formatRelativeTime(prompt.lastUsedAt)}
          </span>
        </div>

        <CopyButton
          size="sm"
          label={hasSlots ? 'Fill & copy' : 'Copy'}
          confettiColor={color?.hex ?? '#C2501E'}
          onCopy={() => onCopyAction(prompt)}
        />
      </div>
    </motion.article>
  );
}
