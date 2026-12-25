'use client';

import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Hash, Loader2, Search, UserCheck, UserPlus, X } from 'lucide-react';
import { useInfinitePosts } from '@/hooks/usePosts';
import { useCategories } from '@/hooks/useCategories';
import { useUserSearch } from '@/hooks/useUserSearch';
import { useToggleFollow } from '@/hooks/useFollow';
import { useAuthStore } from '@/stores/authStore';
import { CategoryFilter } from '@/components/posts/CategoryFilter';
import { PostGridItem } from '@/components/posts/PostGridItem';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { cn, getImageUrl, getInitials } from '@/lib/utils';

function ExploreContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeTag = (searchParams.get('tag') || '').trim().replace(/^#+/, '');

  const currentUser = useAuthStore((s) => s.user);
  const [mode, setMode] = useState('posts'); // 'posts' | 'users'
  const [activeCategory, setActiveCategory] = useState('all');
  const [query, setQuery] = useState('');
  const loadMoreRef = useRef(null);

  const trimmedQuery = query.trim();

  const {
    data: postsData,
    isLoading: postsLoading,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useInfinitePosts(
    {
      categoryId: activeCategory === 'all' ? undefined : activeCategory,
      search: trimmedQuery || undefined,
      tag: activeTag || undefined,
      limit: 9,
    },
    { enabled: mode === 'posts' }
  );

  const posts = useMemo(
    () => (postsData?.pages ? postsData.pages.flatMap((p) => p.posts ?? []) : []),
    [postsData]
  );

  const { data: categories, isLoading: categoriesLoading } = useCategories();

  const shouldSearchUsers = mode === 'users' || trimmedQuery.length > 0;
  const { data: userResult, isLoading: usersLoading } = useUserSearch(trimmedQuery, {
    enabled: shouldSearchUsers,
    limit: mode === 'users' ? 30 : 5,
  });
  const matchedUsers = userResult?.users ?? [];
  const toggleFollow = useToggleFollow();

  useEffect(() => {
    const el = loadMoreRef.current;
    if (!el || mode !== 'posts' || !hasNextPage || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { rootMargin: '180px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [mode, hasNextPage, isFetchingNextPage, fetchNextPage]);

  const clearTag = () => {
    router.push('/explore');
  };

  return (
    <div className="w-full">
      {/* Search Input */}
      <div className="relative mb-3">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={mode === 'users' ? 'Cari username atau nama lengkap...' : 'Cari foto, akun, atau #hashtag...'}
          className="h-10 rounded-xl bg-gray-100/90 border-transparent pl-10 pr-8 text-xs focus-visible:bg-white focus-visible:border-[var(--color-orange)]"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
            aria-label="Bersihkan pencarian"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Mode Tabs: Postingan | Akun */}
      <div className="mb-3 flex rounded-xl bg-gray-100 p-1">
        <button
          type="button"
          onClick={() => setMode('posts')}
          className={cn(
            'flex-1 rounded-lg py-1.5 text-xs font-semibold transition-all cursor-pointer',
            mode === 'posts' ? 'bg-white text-[var(--color-navy)] shadow-2xs' : 'text-gray-500 hover:text-gray-700'
          )}
        >
          Postingan
        </button>
        <button
          type="button"
          onClick={() => setMode('users')}
          className={cn(
            'flex-1 rounded-lg py-1.5 text-xs font-semibold transition-all cursor-pointer',
            mode === 'users' ? 'bg-white text-[var(--color-navy)] shadow-2xs' : 'text-gray-500 hover:text-gray-700'
          )}
        >
          Akun
        </button>
      </div>

      {/* Active Hashtag Filter Banner */}
      {mode === 'posts' && activeTag && (
        <div className="mb-3 flex items-center justify-between rounded-xl border border-orange-200 bg-orange-50/70 px-3 py-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--color-navy)]">
            <Hash className="h-4 w-4 text-[var(--color-orange)]" />
            <span>#{activeTag}</span>
          </div>
          <button
            type="button"
            onClick={clearTag}
            className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold text-gray-500 hover:bg-white hover:text-gray-800 cursor-pointer"
          >
            <X className="h-3 w-3" /> Reset
          </button>
        </div>
      )}

      {/* Inline Matched Accounts Strip when searching in Posts tab */}
      {mode === 'posts' && trimmedQuery && matchedUsers.length > 0 && (
        <div className="mb-3 rounded-2xl border border-gray-100 bg-white p-3 shadow-2xs">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
              Akun yang cocok
            </span>
            <button
              type="button"
              onClick={() => setMode('users')}
              className="text-[11px] font-semibold text-[var(--color-orange)] hover:underline cursor-pointer"
            >
              Lihat semua
            </button>
          </div>
          <div className="divide-y divide-gray-50">
            {matchedUsers.slice(0, 3).map((u) => (
              <UserRow
                key={u.id}
                account={u}
                currentUserId={currentUser?.id}
                onToggleFollow={() => toggleFollow.mutate(u.id)}
                isPending={toggleFollow.isPending}
              />
            ))}
          </div>
        </div>
      )}

      {mode === 'users' ? (
        <div className="rounded-2xl border border-gray-100 bg-white p-3 shadow-2xs">
          {usersLoading ? (
            <div className="space-y-3 py-2">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="flex items-center gap-3">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="flex-1 space-y-1.5">
                    <Skeleton className="h-3.5 w-28" />
                    <Skeleton className="h-3 w-40" />
                  </div>
                </div>
              ))}
            </div>
          ) : matchedUsers.length === 0 ? (
            <div className="py-10 text-center text-xs text-gray-400">
              Tidak ditemukan akun untuk &ldquo;{trimmedQuery}&rdquo;.
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {matchedUsers.map((u) => (
                <UserRow
                  key={u.id}
                  account={u}
                  currentUserId={currentUser?.id}
                  onToggleFollow={() => toggleFollow.mutate(u.id)}
                  isPending={toggleFollow.isPending}
                />
              ))}
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Category Filter Pills */}
          {categoriesLoading ? (
            <div className="flex gap-2 mb-3 overflow-x-auto scrollbar-hide pb-1">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-8 w-20 rounded-full shrink-0" />
              ))}
            </div>
          ) : (
            <div className="mb-3">
              <CategoryFilter
                categories={categories ?? []}
                activeId={activeCategory}
                onChange={setActiveCategory}
              />
            </div>
          )}

          {/* Posts Grid 3-Column */}
          {postsLoading ? (
            <div className="grid grid-cols-3 gap-1">
              {Array.from({ length: 9 }).map((_, i) => (
                <Skeleton key={i} className="aspect-square w-full rounded-md" />
              ))}
            </div>
          ) : posts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-200 py-12 px-4 text-center text-xs text-gray-400">
              {activeTag
                ? `Belum ada post dengan hashtag #${activeTag}.`
                : trimmedQuery
                  ? `Tidak ada hasil post untuk "${trimmedQuery}".`
                  : 'Belum ada post di kategori ini.'}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-3 gap-1">
                {posts.map((post) => (
                  <PostGridItem key={post.id} post={post} />
                ))}
              </div>

              <div ref={loadMoreRef} className="py-4 text-center">
                {hasNextPage && (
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
                )}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}

function UserRow({ account, currentUserId, onToggleFollow, isPending }) {
  const isSelf = Number(account.id) === Number(currentUserId);
  const profile = account.Profile || {};

  return (
    <div className="flex items-center justify-between py-2.5">
      <Link
        href={`/users/${account.username}`}
        className="flex items-center gap-2.5 hover:opacity-85 transition-opacity min-w-0"
      >
        <Avatar className="h-9 w-9 shrink-0 ring-1 ring-gray-100">
          <AvatarImage src={getImageUrl(profile.avatarUrl)} alt={account.username} />
          <AvatarFallback className="text-xs bg-orange-50 text-[var(--color-orange)] font-bold">
            {getInitials(account.username)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="text-xs font-semibold text-[var(--color-navy)] truncate">
            {account.username}
          </p>
          <p className="text-[11px] text-gray-400 truncate">
            {profile.fullName || `@${account.username}`}
          </p>
        </div>
      </Link>

      {!isSelf && (
        <Button
          type="button"
          size="sm"
          variant={account.isFollowing ? 'outline' : 'default'}
          onClick={onToggleFollow}
          disabled={isPending}
          className="ml-2 shrink-0 h-7 px-3 text-xs"
        >
          {account.isFollowing ? (
            <>
              <UserCheck className="h-3 w-3 mr-1" /> Following
            </>
          ) : (
            <>
              <UserPlus className="h-3 w-3 mr-1" /> Follow
            </>
          )}
        </Button>
      )}
    </div>
  );
}

export default function ExplorePage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-3">
          <Skeleton className="h-10 w-full rounded-xl" />
          <div className="grid grid-cols-3 gap-1">
            {Array.from({ length: 9 }).map((_, i) => (
              <Skeleton key={i} className="aspect-square w-full rounded-md" />
            ))}
          </div>
        </div>
      }
    >
      <ExploreContent />
    </Suspense>
  );
}
