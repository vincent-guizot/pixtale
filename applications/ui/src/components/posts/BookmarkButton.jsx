'use client';

import { Bookmark } from 'lucide-react';
import { motion } from 'framer-motion';
import { useToggleBookmark } from '@/hooks/useBookmarks';
import { cn } from '@/lib/utils';

/**
 * Tombol simpan post. Status aktif diturunkan dari prop `isBookmarked`
 * (yang di-update optimistik oleh useToggleBookmark lewat cache React Query).
 */
export function BookmarkButton({ postId, isBookmarked = false, className }) {
  const toggleBookmark = useToggleBookmark();
  const active = Boolean(isBookmarked);

  const handleClick = (e) => {
    e.stopPropagation();
    // Cegah toggle ganda selama request sebelumnya belum selesai
    if (toggleBookmark.isPending) return;
    toggleBookmark.mutate({ postId, isBookmarked: active });
  };

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.85 }}
      onClick={handleClick}
      aria-label={active ? 'Hapus dari Tersimpan' : 'Simpan post'}
      aria-pressed={active}
      aria-busy={toggleBookmark.isPending}
      title={active ? 'Hapus dari Tersimpan' : 'Simpan'}
      className={cn(
        'shrink-0 cursor-pointer transition-opacity hover:opacity-70',
        active ? 'text-[var(--color-orange)]' : 'text-[var(--color-navy)]',
        className
      )}
    >
      <motion.span
        className="block"
        animate={active ? { scale: [1, 1.25, 0.95, 1] } : { scale: 1 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
      >
        <Bookmark
          className={cn('h-5 w-5 transition-colors', active ? 'fill-current' : 'fill-none')}
        />
      </motion.span>
    </motion.button>
  );
}
