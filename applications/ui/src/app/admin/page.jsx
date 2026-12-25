'use client';

import Link from 'next/link';
import {
  ArrowRight,
  Bookmark,
  ExternalLink,
  Flag,
  FolderKanban,
  Heart,
  Image as ImageIcon,
  MessageSquareText,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useAdminOverview } from '@/hooks/useAdmin';
import { getImageUrl, getInitials, timeAgo } from '@/lib/utils';

export default function AdminOverviewPage() {
  const { data, isLoading, isFetching, refetch } = useAdminOverview();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, idx) => (
            <Skeleton key={idx} className="h-28 w-full rounded-2xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-80 w-full rounded-2xl" />
          <Skeleton className="h-80 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  const kpis = data?.kpis || {};
  const recentPosts = data?.recentPosts || [];
  const recentUsers = data?.recentUsers || [];

  const cards = [
    {
      label: 'Total Pengguna',
      value: kpis.totalUsers ?? 0,
      sub: `${kpis.memberUsersCount ?? 0} Member · ${kpis.adminUsersCount ?? 0} Admin${
        kpis.suspendedUsersCount ? ` · ${kpis.suspendedUsersCount} Suspended` : ''
      }`,
      icon: Users,
      accent: 'bg-blue-50 text-blue-600',
      href: '/admin/users',
    },
    {
      label: 'Laporan Terbuka',
      value: kpis.openReportsCount ?? 0,
      sub: 'Menunggu peninjauan moderasi',
      icon: Flag,
      accent: 'bg-red-50 text-red-600',
      href: '/admin/reports',
    },
    {
      label: 'Total Postingan',
      value: kpis.totalPosts ?? 0,
      sub: 'Seluruh foto publik di feed',
      icon: ImageIcon,
      accent: 'bg-orange-50 text-[var(--color-orange)]',
      href: '/admin/posts',
    },
    {
      label: 'Story Aktif (24 Jam)',
      value: kpis.activeStoriesCount ?? 0,
      sub: `${kpis.totalStoriesCount ?? 0} total riwayat story`,
      icon: Sparkles,
      accent: 'bg-pink-50 text-pink-600',
      href: '/admin/stories',
    },
    {
      label: 'Total Komentar',
      value: kpis.totalComments ?? 0,
      sub: 'Interaksi diskusi pada post',
      icon: MessageSquareText,
      accent: 'bg-emerald-50 text-emerald-600',
      href: '/admin/comments',
    },
    {
      label: 'Total Suka & Simpan',
      value: kpis.totalLikes ?? 0,
      sub: `${kpis.totalBookmarks ?? 0} bookmark tersimpan`,
      icon: Heart,
      accent: 'bg-rose-50 text-rose-600',
      href: '/admin/posts',
    },
    {
      label: 'Kategori Konten',
      value: kpis.totalCategories ?? 0,
      sub: 'Klasifikasi topik postingan',
      icon: FolderKanban,
      accent: 'bg-amber-50 text-amber-600',
      href: '/admin/categories',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Ringkasan Ekosistem PixTale</h2>
          <p className="text-xs text-slate-500">
            Statistik real-time aktivitas Member, Story 24 jam, dan moderasi konten.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => refetch()}
          disabled={isFetching}
          className="gap-1.5 text-xs"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? 'animate-spin' : ''}`} />
          <span>Muat Ulang</span>
        </Button>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs hover:border-slate-300 hover:shadow-sm transition-all"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-slate-500">{card.label}</p>
                  <p className="mt-1.5 text-2xl font-bold text-slate-900">{card.value}</p>
                  <p className="mt-1 text-[11px] text-slate-400">{card.sub}</p>
                </div>
                <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${card.accent}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Recent Posts & Recent Users */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Posts */}
        <section className="rounded-2xl border border-slate-200/80 bg-white shadow-2xs overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Postingan Terbaru</h3>
              <p className="text-[11px] text-slate-400">5 unggahan terakhir dari komunitas</p>
            </div>
            <Link
              href="/admin/posts"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-orange)] hover:underline"
            >
              <span>Kelola Semua</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentPosts.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              Belum ada postingan tercatat.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentPosts.map((post) => (
                <div key={post.id} className="flex items-center justify-between gap-3 px-5 py-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={getImageUrl(post.imageUrl)}
                      alt={post.caption || 'Post'}
                      className="h-11 w-11 rounded-xl object-cover bg-slate-100 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 truncate">
                        {post.caption || '(Tanpa caption)'}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        @{post.User?.username || 'unknown'}
                        {post.Category?.name ? ` · ${post.Category.name}` : ''}
                        {post.createdAt ? ` · ${timeAgo(post.createdAt)}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-medium text-rose-600">
                      <Heart className="h-3 w-3" />
                      {post.likesCount ?? 0}
                    </span>
                    <Link
                      href={`/posts/${post.id}`}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100"
                      title="Buka permalink post"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recent Users */}
        <section className="rounded-2xl border border-slate-200/80 bg-white shadow-2xs overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Pengguna Terbaru</h3>
              <p className="text-[11px] text-slate-400">5 akun terakhir yang terdaftar</p>
            </div>
            <Link
              href="/admin/users"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-orange)] hover:underline"
            >
              <span>Kelola Semua</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentUsers.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              Belum ada pengguna tercatat.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentUsers.map((account) => (
                <div key={account.id} className="flex items-center justify-between gap-3 px-5 py-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar className="h-9 w-9 border border-slate-100 shrink-0">
                      <AvatarImage
                        src={getImageUrl(account.Profile?.avatarUrl)}
                        alt={account.username}
                      />
                      <AvatarFallback className="bg-orange-50 text-[var(--color-orange)] text-xs font-bold">
                        {getInitials(account.username)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 truncate">
                        {account.Profile?.fullName || account.username}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        @{account.username} · {account.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {account.role === 'admin' ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[10px] font-bold uppercase text-amber-800">
                        <ShieldCheck className="h-3 w-3" />
                        Admin
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-slate-600">
                        <Bookmark className="h-2.5 w-2.5" />
                        Member
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
