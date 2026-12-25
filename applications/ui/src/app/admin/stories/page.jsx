'use client';

import { useState } from 'react';
import { Clock, Eye, RefreshCw, Sparkles, Trash2 } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { AdminPagination } from '@/components/admin/AdminPagination';
import { useAdminStories, useDeleteAdminStory } from '@/hooks/useAdmin';
import { getImageUrl, getInitials, timeAgo } from '@/lib/utils';

const STATUS_TABS = [
  { value: 'all', label: 'Semua Story' },
  { value: 'active', label: 'Aktif (< 24 Jam)' },
  { value: 'expired', label: 'Kedaluwarsa' },
];

export default function AdminStoriesPage() {
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);

  const { data, isLoading, isFetching, refetch } = useAdminStories({
    status,
    page,
    limit: 12,
  });
  const deleteStory = useDeleteAdminStory();

  const stories = data?.items || [];
  const pagination = data?.pagination || null;

  const handleDelete = (story) => {
    if (confirm(`Hapus story #${story.id} oleh @${story.User?.username || 'user'}?`)) {
      deleteStory.mutate(story.id);
    }
  };

  return (
    <div className="space-y-5">
      {/* Status Tabs & Refresh */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => {
                setStatus(tab.value);
                setPage(1);
              }}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                status === tab.value
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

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

      {/* Stories Moderation Grid */}
      <section className="rounded-2xl border border-slate-200/80 bg-white shadow-2xs overflow-hidden">
        {isLoading ? (
          <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, idx) => (
              <Skeleton key={idx} className="aspect-[3/4] w-full rounded-2xl" />
            ))}
          </div>
        ) : stories.length === 0 ? (
          <div className="p-14 text-center space-y-2">
            <Sparkles className="h-7 w-7 text-slate-300 mx-auto" />
            <p className="text-xs font-medium text-slate-500">
              Tidak ada story pada filter ini.
            </p>
          </div>
        ) : (
          <div className="p-5 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {stories.map((story) => (
              <article
                key={story.id}
                className="rounded-2xl border border-slate-200/80 overflow-hidden bg-slate-50 flex flex-col"
              >
                <div className="relative aspect-[4/5] bg-slate-900 overflow-hidden">
                  <img
                    src={getImageUrl(story.imageUrl)}
                    alt={`Story #${story.id}`}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase shadow-xs ${
                        story.isActive
                          ? 'bg-emerald-500 text-white'
                          : 'bg-slate-800/90 text-slate-300'
                      }`}
                    >
                      {story.isActive ? 'Aktif' : 'Expired'}
                    </span>

                    <span className="inline-flex items-center gap-1 rounded-full bg-black/60 backdrop-blur-xs px-2 py-0.5 text-[10px] font-medium text-white">
                      <Eye className="h-3 w-3" />
                      {story.viewsCount ?? 0}
                    </span>
                  </div>

                  {story.expiresAt && (
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-2.5">
                      <p className="text-[10px] text-white/90 truncate">
                        Exp: {new Date(story.expiresAt).toLocaleString('id-ID')}
                      </p>
                    </div>
                  )}
                </div>

                <div className="p-3 bg-white flex-1 flex flex-col justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <Avatar className="h-7 w-7 border border-slate-100 shrink-0">
                      <AvatarImage
                        src={getImageUrl(story.User?.Profile?.avatarUrl)}
                        alt={story.User?.username}
                      />
                      <AvatarFallback className="text-[10px] bg-orange-50 text-[var(--color-orange)] font-bold">
                        {getInitials(story.User?.username || 'U')}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 truncate">
                        @{story.User?.username || 'unknown'}
                      </p>
                      <p className="text-[10px] text-slate-400 inline-flex items-center gap-1">
                        <Clock className="h-2.5 w-2.5" />
                        {story.createdAt ? `${timeAgo(story.createdAt)} lalu` : '—'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    <span className="text-[10px] font-mono text-slate-400">ID #{story.id}</span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={deleteStory.isPending}
                      onClick={() => handleDelete(story)}
                      className="h-7 px-2.5 text-[11px] gap-1 text-red-600 border-red-100 hover:bg-red-50"
                    >
                      <Trash2 className="h-3 w-3" />
                      <span>Hapus</span>
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        <AdminPagination pagination={pagination} onPageChange={setPage} />
      </section>
    </div>
  );
}
