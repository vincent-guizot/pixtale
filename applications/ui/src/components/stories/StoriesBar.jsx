'use client';

import { useRef, useState } from 'react';
import { Loader2, Plus } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuthStore } from '@/stores/authStore';
import { useCreateStory, useStories } from '@/hooks/useStories';
import { StoryViewerModal } from './StoryViewerModal';
import { cn, getImageUrl, getInitials } from '@/lib/utils';

export function StoriesBar() {
  const user = useAuthStore((s) => s.user);
  const { data: groups = [], isLoading } = useStories();
  const createStory = useCreateStory();
  const fileInputRef = useRef(null);
  const [viewerIndex, setViewerIndex] = useState(null);

  const ownGroupIndex = groups.findIndex((g) => Number(g.user?.id) === Number(user?.id));
  const ownGroup = ownGroupIndex >= 0 ? groups[ownGroupIndex] : null;

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    createStory.mutate(file);
    e.target.value = '';
  };

  const triggerUpload = (e) => {
    e?.stopPropagation?.();
    fileInputRef.current?.click();
  };

  return (
    <section className="mb-3 rounded-2xl border border-gray-100 bg-white px-3 py-2.5 shadow-2xs">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={handleFileChange}
        className="hidden"
        aria-label="Upload story gambar"
      />

      <div className="flex items-center gap-3 overflow-x-auto scrollbar-hide pb-0.5">
        {/* Cerita Kamu */}
        <div className="flex flex-col items-center shrink-0 w-16">
          <div className="relative">
            <button
              type="button"
              onClick={() => (ownGroup ? setViewerIndex(ownGroupIndex) : triggerUpload())}
              disabled={createStory.isPending}
              className={cn(
                'rounded-full p-[2.5px] transition-transform hover:scale-105 cursor-pointer',
                ownGroup
                  ? 'bg-gradient-to-tr from-[var(--color-orange)] via-rose-500 to-purple-600'
                  : 'bg-gray-200'
              )}
              aria-label="Cerita kamu"
            >
              <Avatar className="h-13 w-13 border-2 border-white">
                <AvatarImage src={getImageUrl(user?.Profile?.avatarUrl)} alt={user?.username} />
                <AvatarFallback className="text-sm bg-orange-50 text-[var(--color-orange)] font-bold">
                  {user ? getInitials(user.username) : '?'}
                </AvatarFallback>
              </Avatar>
            </button>

            <button
              type="button"
              onClick={triggerUpload}
              disabled={createStory.isPending}
              className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-[var(--color-orange)] text-white shadow-xs hover:bg-orange-600 cursor-pointer"
              aria-label="Tambah story baru"
              title="Tambah story 24 jam"
            >
              {createStory.isPending ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <Plus className="h-3 w-3" strokeWidth={3} />
              )}
            </button>
          </div>
          <span className="mt-1 w-full truncate text-center text-[10px] font-medium text-gray-600">
            Cerita Kamu
          </span>
        </div>

        {/* Loading skeleton */}
        {isLoading &&
          [1, 2, 3].map((n) => (
            <div key={n} className="flex flex-col items-center shrink-0 w-16 gap-1">
              <Skeleton className="h-14 w-14 rounded-full" />
              <Skeleton className="h-2.5 w-12" />
            </div>
          ))}

        {/* Creator Story Groups (excluding own group since shown first) */}
        {!isLoading &&
          groups.map((group, idx) => {
            if (Number(group.user?.id) === Number(user?.id)) return null;
            return (
              <button
                key={group.user?.id ?? idx}
                type="button"
                onClick={() => setViewerIndex(idx)}
                className="flex flex-col items-center shrink-0 w-16 group cursor-pointer"
              >
                <div
                  className={cn(
                    'rounded-full p-[2.5px] transition-transform group-hover:scale-105',
                    group.hasUnviewed
                      ? 'bg-gradient-to-tr from-[var(--color-orange)] via-rose-500 to-purple-600'
                      : 'bg-gray-200'
                  )}
                >
                  <Avatar className="h-13 w-13 border-2 border-white">
                    <AvatarImage
                      src={getImageUrl(group.user?.Profile?.avatarUrl)}
                      alt={group.user?.username}
                    />
                    <AvatarFallback className="text-sm bg-orange-50 text-[var(--color-orange)] font-bold">
                      {getInitials(group.user?.username)}
                    </AvatarFallback>
                  </Avatar>
                </div>
                <span className="mt-1 w-full truncate text-center text-[10px] font-medium text-[var(--color-navy)]">
                  {group.user?.username}
                </span>
              </button>
            );
          })}
      </div>

      {viewerIndex !== null && groups[viewerIndex] && (
        <StoryViewerModal
          groups={groups}
          initialGroupIndex={viewerIndex}
          onClose={() => setViewerIndex(null)}
        />
      )}
    </section>
  );
}
