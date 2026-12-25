'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ImagePlus, Users, Compass, UserPlus, Loader2 } from 'lucide-react';
import { useInfinitePosts } from '@/hooks/usePosts';
import { useSuggestions, useToggleFollow } from '@/hooks/useFollow';
import { PostCard } from '@/components/posts/PostCard';
import { StoriesBar } from '@/components/stories/StoriesBar';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/stores/authStore';
import { getInitials, cn, getImageUrl } from '@/lib/utils';

export default function HomePage() {
  const [activeTab, setActiveTab] = useState('for-you'); // 'for-you' | 'following'
  const user = useAuthStore((state) => state.user);
  const loadMoreRef = useRef(null);

  const postsParams = activeTab === 'following' ? { feed: 'following', limit: 6 } : { limit: 6 };
  const {
    data,
    isLoading,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useInfinitePosts(postsParams);

  const posts = useMemo(
    () => (data?.pages ? data.pages.flatMap((p) => p.posts ?? []) : []),
    [data]
  );

  const { data: suggestions = [] } = useSuggestions(5);
  const toggleFollowMutation = useToggleFollow();

  useEffect(() => {
    const el = loadMoreRef.current;
    if (!el || !hasNextPage || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { rootMargin: '200px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  return (
    <div className="w-full">
      {/* Stories 24 Jam */}
      <StoriesBar />

      {/* Mobile Tab Switcher: For You vs Following */}
      <div className="mb-3 flex border-b border-gray-100">
        <button
          type="button"
          onClick={() => setActiveTab('for-you')}
          className={cn(
            'flex-1 pb-2.5 text-center text-sm font-semibold transition-colors border-b-2 cursor-pointer',
            activeTab === 'for-you'
              ? 'border-[var(--color-orange)] text-[var(--color-navy)] font-bold'
              : 'border-transparent text-gray-400 hover:text-gray-600'
          )}
        >
          For You
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('following')}
          className={cn(
            'flex-1 pb-2.5 text-center text-sm font-semibold transition-colors border-b-2 cursor-pointer',
            activeTab === 'following'
              ? 'border-[var(--color-orange)] text-[var(--color-navy)] font-bold'
              : 'border-transparent text-gray-400 hover:text-gray-600'
          )}
        >
          Following
        </button>
      </div>

      {/* Quick composer */}
      <Link
        href="/create"
        className="mb-4 flex items-center gap-3 rounded-2xl border border-gray-100 bg-white px-3.5 py-2.5 shadow-2xs hover:bg-gray-50 transition-colors"
      >
        <Avatar className="h-8 w-8 ring-1 ring-gray-100">
          <AvatarImage src={getImageUrl(user?.Profile?.avatarUrl)} alt={user?.username} />
          <AvatarFallback className="text-xs bg-orange-50 text-[var(--color-orange)]">
            {user ? getInitials(user.username) : '?'}
          </AvatarFallback>
        </Avatar>
        <span className="flex-1 text-xs text-gray-400">Bagikan momen barumu hari ini...</span>
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-orange-50 text-[var(--color-orange)]">
          <ImagePlus className="h-4 w-4" />
        </div>
      </Link>

      {/* Loading state */}
      {isLoading && (
        <div className="space-y-4">
          {[1, 2].map((itemNumber) => (
            <div key={itemNumber} className="rounded-2xl border border-gray-100 bg-white overflow-hidden shadow-2xs">
              <div className="flex items-center gap-3 p-3.5">
                <Skeleton className="h-9 w-9 rounded-full" />
                <Skeleton className="h-4 w-28" />
              </div>
              <Skeleton className="aspect-square w-full rounded-none" />
              <div className="p-3.5 space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-3 w-44" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State: Tab For You */}
      {!isLoading && activeTab === 'for-you' && posts.length === 0 && (
        <div className="rounded-2xl border border-dashed border-gray-200 py-12 px-4 text-center text-gray-400 text-sm">
          <p className="mb-2 text-2xl">📸</p>
          Belum ada post. Jadi yang pertama share momen kamu di PixTale!
        </div>
      )}

      {/* Empty State: Tab Following dengan Rekomendasi Kreator */}
      {!isLoading && activeTab === 'following' && posts.length === 0 && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 text-center shadow-2xs">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-orange-50 text-[var(--color-orange)] mb-2.5">
              <Users className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-bold text-[var(--color-navy)]">
              Feed Following Masih Kosong
            </h3>
            <p className="mt-1 text-xs text-gray-400 leading-relaxed">
              Ikuti kreator atau teman lain untuk melihat postingan terbaru mereka di sini!
            </p>
            <div className="mt-4 flex justify-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setActiveTab('for-you')}
                className="text-xs h-8"
              >
                Feed For You
              </Button>
              <Button size="sm" asChild className="text-xs h-8">
                <Link href="/explore">
                  <Compass className="h-3.5 w-3.5 mr-1" /> Explore
                </Link>
              </Button>
            </div>
          </div>

          {suggestions.length > 0 && (
            <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-2xs">
              <h4 className="text-xs font-bold text-[var(--color-navy)] uppercase tracking-wide mb-3">
                Rekomendasi Akun
              </h4>
              <div className="divide-y divide-gray-50">
                {suggestions.map((suggestedUser) => {
                  const profile = suggestedUser.Profile || {};
                  return (
                    <div
                      key={suggestedUser.id}
                      className="flex items-center justify-between py-2.5"
                    >
                      <Link
                        href={`/users/${suggestedUser.username}`}
                        className="flex items-center gap-2.5 hover:opacity-85 transition-opacity min-w-0"
                      >
                        <Avatar className="h-9 w-9 shrink-0 ring-1 ring-gray-100">
                          <AvatarImage src={getImageUrl(profile.avatarUrl)} alt={suggestedUser.username} />
                          <AvatarFallback className="text-xs">{getInitials(suggestedUser.username)}</AvatarFallback>
                        </Avatar>
                        <div className="min-w-0 truncate">
                          <p className="text-xs font-semibold text-[var(--color-navy)] truncate">
                            {suggestedUser.username}
                          </p>
                          {profile.fullName && (
                            <p className="text-[11px] text-gray-400 truncate">{profile.fullName}</p>
                          )}
                        </div>
                      </Link>

                      <Button
                        size="sm"
                        onClick={() => toggleFollowMutation.mutate(suggestedUser.id)}
                        disabled={toggleFollowMutation.isPending}
                        className="ml-2 shrink-0 h-7 px-3 text-xs"
                      >
                        <UserPlus className="h-3 w-3 mr-1" /> Follow
                      </Button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Render Posts + Infinite Scroll */}
      {!isLoading && posts.length > 0 && (
        <div className="space-y-4">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}

          <div ref={loadMoreRef} className="py-2 text-center">
            {hasNextPage ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fetchNextPage()}
                disabled={isFetchingNextPage}
                className="text-xs h-8"
              >
                {isFetchingNextPage ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                    Memuat...
                  </>
                ) : (
                  'Muat Lebih Banyak'
                )}
              </Button>
            ) : (
              <p className="text-[11px] text-gray-400">Semua postingan sudah ditampilkan ✨</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
