'use client';

import { useState } from 'react';
import { Search } from 'lucide-react';
import { usePosts } from '@/hooks/usePosts';
import { useCategories } from '@/hooks/useCategories';
import { CategoryFilter } from '@/components/posts/CategoryFilter';
import { PostGridItem } from '@/components/posts/PostGridItem';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';

export default function ExplorePage() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [query, setQuery] = useState('');

  // Filter berbasis query di backend
  const { data: posts, isLoading: postsLoading } = usePosts({
    categoryId: activeCategory === 'all' ? undefined : activeCategory,
    search: query.trim() || undefined,
  });
  const { data: categories, isLoading: categoriesLoading } = useCategories();

  return (
    <div className="w-full">
      {/* Search Input */}
      <div className="relative mb-3">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari foto, kategori, inspirasi..."
          className="h-10 rounded-xl bg-gray-100/90 border-transparent pl-10 text-xs focus-visible:bg-white focus-visible:border-[var(--color-orange)]"
        />
      </div>

      {/* Category Filter Pills */}
      {categoriesLoading ? (
        <div className="flex gap-2 mb-3 overflow-x-auto scrollbar-hide pb-1">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-8 w-20 rounded-full shrink-0" />
          ))}
        </div>
      ) : (
        <div className="mb-3">
          <CategoryFilter categories={categories ?? []} activeId={activeCategory} onChange={setActiveCategory} />
        </div>
      )}

      {/* Posts Grid 3-Column */}
      {postsLoading ? (
        <div className="grid grid-cols-3 gap-1">
          {Array.from({ length: 9 }).map((_, i) => (
            <Skeleton key={i} className="aspect-square w-full rounded-md" />
          ))}
        </div>
      ) : !posts || posts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-200 py-12 px-4 text-center text-xs text-gray-400">
          {query.trim() ? `Tidak ada hasil untuk "${query.trim()}".` : 'Belum ada post di kategori ini.'}
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-1">
          {posts.map((post) => (
            <PostGridItem key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}
