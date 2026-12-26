import { motion, useReducedMotion } from 'framer-motion';
import { MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import type { Collection } from '../types';
import { getCollectionColor } from '../types';
import { deterministicTilt, formatRelativeTime } from '../utils/slots';

interface CollectionCardProps {
  collection: Collection;
  promptCount: number;
  lastUsedAt: number | null;
  onOpen: (collectionId: string) => void;
  onEdit: (collection: Collection) => void;
  onDelete: (collection: Collection) => void;
}

export function CollectionCard({
  collection,
  promptCount,
  lastUsedAt,
  onOpen,
  onEdit,
  onDelete,
}: CollectionCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const color = getCollectionColor(collection.color);
  const tilt = prefersReducedMotion ? 0 : deterministicTilt(collection.id);

  return (
    <motion.div
      layout
      initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0, rotate: tilt }}
      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
      whileHover={prefersReducedMotion ? undefined : { y: -4, rotate: 0 }}
      whileTap={prefersReducedMotion ? undefined : { y: 2, rotate: 0 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="group relative pt-6"
    >
      {/* Top-left physical folder tab holding the collection emoji */}
      <div
        aria-hidden="true"
        className="absolute top-0 left-3 z-10 flex h-8 min-w-[54px] items-center justify-center rounded-t-[8px] border-[1.5px] border-b-0 border-shadow px-3 text-base"
        style={{ backgroundColor: color.hex }}
      >
        <span>{collection.emoji}</span>
      </div>

      {/* Main folder body with shared layout backdrop for smooth open transition */}
      <motion.div
        layoutId={`collection-surface-${collection.id}`}
        className="card-paper card-paper-hover relative overflow-hidden"
        style={{ borderColor: 'var(--border)' }}
      >
        <button
          type="button"
          onClick={() => onOpen(collection.id)}
          className="block w-full text-left cursor-pointer"
        >
          {/* Solid flat color header strip */}
          <div
            className="flex min-h-[78px] flex-col justify-end border-b-[1.5px] border-shadow px-5 pb-3.5 pt-4 pr-12"
            style={{ backgroundColor: color.hex, color: color.onColor }}
          >
            <h3
              className="font-serif text-[1.55rem] font-bold leading-[1.15] tracking-[-0.02em]"
              style={{ fontVariationSettings: '"opsz" 36' }}
            >
              {collection.name}
            </h3>
          </div>

          {/* Card body metadata */}
          <div className="px-5 py-4">
            <p className="line-clamp-2 min-h-[2.6em] text-sm leading-snug text-muted">
              {collection.description || 'No show notes yet.'}
            </p>
            <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-3 font-mono text-xs text-muted">
              <span>
                {promptCount} {promptCount === 1 ? 'prompt' : 'prompts'}
              </span>
              <span>{formatRelativeTime(lastUsedAt)}</span>
            </div>
          </div>
        </button>

        {/* Actions menu pinned top-right */}
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <button
              type="button"
              onClick={(e) => e.stopPropagation()}
              aria-label={`More options for ${collection.name}`}
              className="absolute top-2.5 right-2.5 z-20 inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-transparent transition-colors hover:border-current/40 hover:bg-black/15 cursor-pointer"
              style={{ color: color.onColor }}
            >
              <MoreHorizontal className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </button>
          </DropdownMenu.Trigger>

          <DropdownMenu.Portal>
            <DropdownMenu.Content
              align="end"
              sideOffset={6}
              className="z-50 min-w-[160px] rounded-[8px] border-[1.5px] border-shadow bg-surface p-1.5 shadow-[4px_4px_0_0_var(--shadow)]"
            >
              <DropdownMenu.Item
                onSelect={() => onEdit(collection)}
                className="flex items-center gap-2 rounded-[5px] px-2.5 py-2 text-sm text-ink outline-none cursor-pointer data-[highlighted]:bg-bg"
              >
                <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>Edit collection</span>
              </DropdownMenu.Item>
              <DropdownMenu.Separator className="my-1 h-px bg-border" />
              <DropdownMenu.Item
                onSelect={() => onDelete(collection)}
                className="flex items-center gap-2 rounded-[5px] px-2.5 py-2 text-sm text-[#A62D2D] outline-none cursor-pointer data-[highlighted]:bg-bg"
              >
                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>Delete</span>
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </motion.div>
    </motion.div>
  );
}
