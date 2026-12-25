'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ExternalLink, RefreshCw, Search, Trash2 } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { AdminPagination } from '@/components/admin/AdminPagination';
import { useAdminComments, useDeleteAdminComment } from '@/hooks/useAdmin';
import { getImageUrl, getInitials, timeAgo } from '@/lib/utils';

export default function AdminCommentsPage() {
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading, isFetching, refetch } = useAdminComments({
    search: search || undefined,
    page,
    limit: 15,
  });
  const deleteComment = useDeleteAdminComment();

  const comments = data?.items || [];
  const pagination = data?.pagination || null;

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const handleReset = () => {
    setSearchInput('');
    setSearch('');
    setPage(1);
  };

  const handleDelete = (comment) => {
    if (confirm(`Hapus komentar oleh @${comment.User?.username || 'user'}?`)) {
      deleteComment.mutate(comment.id);
    }
  };

  return (
    <div className="space-y-5">
      {/* Search Bar */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <form onSubmit={handleSearch} className="flex flex-1 items-center gap-2">
          <div className="relative flex-1 max-w-md">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Cari isi pesan komentar..."
              className="pl-9 h-9 text-xs"
            />
          </div>
          <Button type="submit" size="sm" className="h-9 text-xs">
            Cari
          </Button>
          {search && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleReset}
              className="h-9 text-xs"
            >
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

      {/* Comments Table */}
      <section className="rounded-2xl border border-slate-200/80 bg-white shadow-2xs overflow-hidden">
        {isLoading ? (
          <div className="p-5 space-y-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <Skeleton key={idx} className="h-14 w-full rounded-xl" />
            ))}
          </div>
        ) : comments.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-400">
            Tidak ada komentar ditemukan.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Komentator</th>
                  <th className="px-4 py-3">Isi Komentar</th>
                  <th className="px-4 py-3">Target Postingan</th>
                  <th className="px-4 py-3">Waktu</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {comments.map((comment) => (
                  <tr key={comment.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <Avatar className="h-8 w-8 border border-slate-100 shrink-0">
                          <AvatarImage
                            src={getImageUrl(comment.User?.Profile?.avatarUrl)}
                            alt={comment.User?.username}
                          />
                          <AvatarFallback className="text-[10px] bg-orange-50 text-[var(--color-orange)] font-bold">
                            {getInitials(comment.User?.username || 'U')}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-semibold text-slate-900">
                            @{comment.User?.username || 'unknown'}
                          </p>
                          <p className="text-[11px] text-slate-400">{comment.User?.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 max-w-md">
                      <p className="text-slate-800 leading-relaxed">{comment.message}</p>
                    </td>
                    <td className="px-4 py-3">
                      {comment.Post ? (
                        <Link
                          href={`/posts/${comment.Post.id}`}
                          className="inline-flex items-center gap-2 rounded-xl border border-slate-200/70 bg-slate-50 px-2.5 py-1.5 hover:bg-slate-100 transition-colors max-w-[220px]"
                        >
                          <img
                            src={getImageUrl(comment.Post.imageUrl)}
                            alt="Post"
                            className="h-7 w-7 rounded-md object-cover shrink-0"
                          />
                          <span className="truncate text-[11px] font-medium text-slate-700">
                            {comment.Post.caption || `Post #${comment.Post.id}`}
                          </span>
                          <ExternalLink className="h-3 w-3 text-slate-400 shrink-0" />
                        </Link>
                      ) : (
                        <span className="text-slate-300">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                      {comment.createdAt ? `${timeAgo(comment.createdAt)} lalu` : '—'}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={deleteComment.isPending}
                        onClick={() => handleDelete(comment)}
                        className="h-8 px-2.5 text-xs gap-1 text-red-600 border-red-100 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Hapus</span>
                      </Button>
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
