'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ExternalLink,
  Heart,
  MessageCircle,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { AdminPagination } from '@/components/admin/AdminPagination';
import { useAdminPosts, useDeleteAdminPost } from '@/hooks/useAdmin';
import { useCategories } from '@/hooks/useCategories';
import { getImageUrl, timeAgo } from '@/lib/utils';

export default function AdminPostsPage() {
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [page, setPage] = useState(1);

  const { data: categories = [] } = useCategories();
  const { data, isLoading, isFetching, refetch } = useAdminPosts({
    search: search || undefined,
    categoryId: categoryId || undefined,
    page,
    limit: 10,
  });
  const deletePost = useDeleteAdminPost();

  const posts = data?.items || [];
  const pagination = data?.pagination || null;

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const handleReset = () => {
    setSearchInput('');
    setSearch('');
    setCategoryId('');
    setPage(1);
  };

  const handleDelete = (post) => {
    if (confirm(`Hapus postingan #${post.id} oleh @${post.User?.username || 'user'}?`)) {
      deletePost.mutate(post.id);
    }
  };

  return (
    <div className="space-y-5">
      {/* Filter Toolbar */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <form onSubmit={handleSearch} className="flex flex-1 flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Cari caption atau #hashtag..."
              className="pl-9 h-9 text-xs"
            />
          </div>

          <select
            value={categoryId}
            onChange={(e) => {
              setCategoryId(e.target.value);
              setPage(1);
            }}
            aria-label="Filter kategori"
            className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none focus:border-[var(--color-orange)]"
          >
            <option value="">Semua Kategori</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          <Button type="submit" size="sm" className="h-9 text-xs">
            Filter
          </Button>
          {(search || categoryId) && (
            <Button type="button" variant="outline" size="sm" onClick={handleReset} className="h-9 text-xs">
              Reset
            </Button>
          )}
        </form>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => refetch()}
          disabled={isFetching}
          className="h-9 gap-1.5 text-xs"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </Button>
      </div>

      {/* Posts Moderation Table */}
      <section className="rounded-2xl border border-slate-200/80 bg-white shadow-2xs overflow-hidden">
        {isLoading ? (
          <div className="p-5 space-y-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <Skeleton key={idx} className="h-14 w-full rounded-xl" />
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-400">
            Tidak ada postingan yang cocok dengan filter saat ini.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Postingan</th>
                  <th className="px-4 py-3">Penulis</th>
                  <th className="px-4 py-3">Kategori</th>
                  <th className="px-4 py-3">Interaksi</th>
                  <th className="px-4 py-3">Waktu</th>
                  <th className="px-4 py-3 text-right">Aksi Moderasi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {posts.map((post) => (
                  <tr key={post.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3 max-w-sm">
                        <img
                          src={getImageUrl(post.imageUrl)}
                          alt={post.caption || 'Post'}
                          className="h-12 w-12 rounded-xl object-cover bg-slate-100 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 line-clamp-2">
                            {post.caption || '(Tanpa caption)'}
                          </p>
                          <p className="text-[10px] font-mono text-slate-400 mt-0.5">
                            ID #{post.id}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-800">@{post.User?.username || '—'}</p>
                      <p className="text-[11px] text-slate-400">{post.User?.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      {post.Category ? (
                        <span className="inline-flex rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-medium text-blue-700">
                          {post.Category.name}
                        </span>
                      ) : (
                        <span className="text-slate-300">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3 text-slate-600">
                        <span className="inline-flex items-center gap-1">
                          <Heart className="h-3.5 w-3.5 text-rose-500" />
                          {post.likesCount ?? 0}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MessageCircle className="h-3.5 w-3.5 text-blue-500" />
                          {post.commentsCount ?? 0}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                      {post.createdAt ? `${timeAgo(post.createdAt)} lalu` : '—'}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <Button asChild variant="outline" size="sm" className="h-8 px-2.5 text-xs gap-1">
                          <Link href={`/posts/${post.id}`}>
                            <ExternalLink className="h-3.5 w-3.5" />
                            <span>Lihat</span>
                          </Link>
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={deletePost.isPending}
                          onClick={() => handleDelete(post)}
                          className="h-8 px-2.5 text-xs gap-1 text-red-600 border-red-100 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Hapus</span>
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <AdminPagination pagination={pagination} onPageChange={setPage} />
      </section>
    </div>
  );
}
