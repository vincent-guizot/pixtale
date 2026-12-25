'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Eye, Flag, Trash2, X } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ReportDialog } from '@/components/reports/ReportDialog';
import { useAuthStore } from '@/stores/authStore';
import { useDeleteStory, useMarkStoryViewed } from '@/hooks/useStories';
import { getImageUrl, getInitials, timeAgo } from '@/lib/utils';

const STORY_DURATION_MS = 5000;

export function StoryViewerModal({ groups = [], initialGroupIndex = 0, onClose }) {
  const user = useAuthStore((s) => s.user);
  const markViewed = useMarkStoryViewed();
  const deleteStory = useDeleteStory();

  const [groupIdx, setGroupIdx] = useState(initialGroupIndex);
  const [storyIdx, setStoryIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const [reportOpen, setReportOpen] = useState(false);
  const viewedIdsRef = useRef(new Set());

  const activeGroup = groups[groupIdx];
  const stories = activeGroup?.stories ?? [];
  const activeStory = stories[storyIdx] ?? null;

  const goNext = useCallback(() => {
    if (!activeGroup) {
      onClose();
      return;
    }
    if (storyIdx + 1 < stories.length) {
      setStoryIdx((i) => i + 1);
      setProgress(0);
    } else if (groupIdx + 1 < groups.length) {
      setGroupIdx((g) => g + 1);
      setStoryIdx(0);
      setProgress(0);
    } else {
      onClose();
    }
  }, [activeGroup, storyIdx, stories.length, groupIdx, groups.length, onClose]);

  const goPrev = useCallback(() => {
    if (storyIdx > 0) {
      setStoryIdx((i) => i - 1);
      setProgress(0);
    } else if (groupIdx > 0) {
      const prevGroup = groups[groupIdx - 1];
      const prevLen = prevGroup?.stories?.length ?? 1;
      setGroupIdx((g) => g - 1);
      setStoryIdx(Math.max(0, prevLen - 1));
      setProgress(0);
    } else {
      setProgress(0);
    }
  }, [storyIdx, groupIdx, groups]);

  useEffect(() => {
    if (!activeStory) return;
    if (!activeStory.isViewed && !viewedIdsRef.current.has(activeStory.id)) {
      viewedIdsRef.current.add(activeStory.id);
      markViewed.mutate(activeStory.id);
    }
  }, [activeStory, markViewed]);

  useEffect(() => {
    if (!activeStory || deleteStory.isPending || reportOpen) return;
    const stepMs = 50;
    const increment = (stepMs / STORY_DURATION_MS) * 100;
    let accumulated = 0;

    const timer = setInterval(() => {
      accumulated += increment;
      if (accumulated >= 100) {
        clearInterval(timer);
        goNext();
      } else {
        setProgress(accumulated);
      }
    }, stepMs);

    return () => clearInterval(timer);
  }, [activeStory, deleteStory.isPending, reportOpen, goNext]);

  useEffect(() => {
    if (reportOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose, goNext, goPrev, reportOpen]);

  if (!activeGroup || !activeStory) {
    return null;
  }

  const isOwner = Number(activeStory.userId) === Number(user?.id);
  const canDelete = isOwner || user?.role === 'admin';

  const handleDelete = (e) => {
    e.stopPropagation();
    if (!confirm('Hapus story ini?')) return;
    deleteStory.mutate(activeStory.id, {
      onSuccess: () => {
        if (stories.length <= 1 && groups.length <= 1) {
          onClose();
        } else if (stories.length <= 1) {
          if (groupIdx + 1 < groups.length) {
            setStoryIdx(0);
            setProgress(0);
          } else {
            onClose();
          }
        } else {
          setStoryIdx((idx) => Math.max(0, idx - 1));
          setProgress(0);
        }
      },
    });
  };

  const handleSurfaceClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    if (clickX < rect.width * 0.35) {
      goPrev();
    } else {
      goNext();
    }
  };

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-0 sm:p-4"
        role="dialog"
        aria-modal="true"
        aria-label={`Story ${activeGroup.user?.username}`}
      >
        <div className="relative flex h-full w-full max-w-[420px] max-h-[820px] flex-col overflow-hidden bg-neutral-950 sm:rounded-3xl sm:border sm:border-white/10">
          {/* Progress segments */}
          <div className="absolute top-0 inset-x-0 z-20 flex gap-1 p-3">
            {stories.map((s, idx) => {
              const width = idx < storyIdx ? 100 : idx === storyIdx ? Math.min(100, progress) : 0;
              return (
                <div key={s.id} className="h-1 flex-1 overflow-hidden rounded-full bg-white/30">
                  <div
                    className="h-full bg-white transition-[width] duration-75 ease-linear"
                    style={{ width: `${width}%` }}
                  />
                </div>
              );
            })}
          </div>

          {/* Header */}
          <div className="absolute top-5 inset-x-0 z-20 flex items-center justify-between px-3.5 pt-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <Avatar className="h-8 w-8 border border-white/40">
                <AvatarImage
                  src={getImageUrl(activeGroup.user?.Profile?.avatarUrl)}
                  alt={activeGroup.user?.username}
                />
                <AvatarFallback className="text-xs bg-orange-500 text-white font-bold">
                  {getInitials(activeGroup.user?.username)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="text-xs font-bold text-white truncate">{activeGroup.user?.username}</p>
                <p className="text-[10px] text-white/70">{timeAgo(activeStory.createdAt)} ago</p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {canDelete && (
                <span className="inline-flex items-center gap-1 rounded-full bg-black/50 px-2 py-1 text-[11px] text-white/90">
                  <Eye className="h-3.5 w-3.5" />
                  {activeStory.viewsCount ?? 0}
                </span>
              )}
              {!isOwner && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setReportOpen(true);
                  }}
                  className="rounded-full bg-black/50 p-1.5 text-white/90 hover:bg-amber-600 transition-colors cursor-pointer"
                  aria-label="Laporkan story"
                  title="Laporkan story"
                >
                  <Flag className="h-4 w-4" />
                </button>
              )}
              {canDelete && (
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={deleteStory.isPending}
                  className="rounded-full bg-black/50 p-1.5 text-white/90 hover:bg-red-600 transition-colors cursor-pointer"
                  aria-label="Hapus story"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="rounded-full bg-black/50 p-1.5 text-white hover:bg-white/20 transition-colors cursor-pointer"
                aria-label="Tutup story"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Tap surface & Image */}
          <div
            onClick={handleSurfaceClick}
            className="relative flex flex-1 items-center justify-center cursor-pointer select-none"
          >
            <img
              src={getImageUrl(activeStory.imageUrl)}
              alt={`Story oleh ${activeGroup.user?.username}`}
              className="max-h-full w-full object-contain"
            />

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goPrev();
              }}
              className="hidden sm:flex absolute left-2 top-1/2 -translate-y-1/2 h-8 w-8 items-center justify-center rounded-full bg-black/40 text-white/80 hover:bg-black/70 cursor-pointer"
              aria-label="Story sebelumnya"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goNext();
              }}
              className="hidden sm:flex absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 items-center justify-center rounded-full bg-black/40 text-white/80 hover:bg-black/70 cursor-pointer"
              aria-label="Story berikutnya"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <ReportDialog
        open={reportOpen}
        onOpenChange={setReportOpen}
        targetType="story"
        targetId={activeStory.id}
        targetLabel={`Story @${activeGroup.user?.username || 'user'}`}
      />
    </>
  );
}
