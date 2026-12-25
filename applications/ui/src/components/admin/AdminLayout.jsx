'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Activity,
  Camera,
  ExternalLink,
  Flag,
  FolderKanban,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/stores/authStore';
import { useLogout } from '@/hooks/useAuth';
import { useAdminOverview } from '@/hooks/useAdmin';
import { getImageUrl, getInitials } from '@/lib/utils';

const NAV_ITEMS = [
  { href: '/admin', label: 'Overview KPI', icon: LayoutDashboard, exact: true },
  { href: '/admin/categories', label: 'Kategori Konten', icon: FolderKanban },
  { href: '/admin/posts', label: 'Moderasi Post', icon: ImageIcon },
  { href: '/admin/stories', label: 'Moderasi Story 24j', icon: Sparkles },
  { href: '/admin/comments', label: 'Moderasi Komentar', icon: MessageSquareText },
  { href: '/admin/reports', label: 'Antrean Laporan', icon: Flag, showOpenReports: true },
  { href: '/admin/users', label: 'Manajemen User', icon: Users },
  { href: '/admin/monitoring', label: 'Monitoring & Log', icon: Activity },
];

export function AdminLayout({ children }) {
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const logout = useLogout();
  const { data: overview } = useAdminOverview();
  const openReportsCount = overview?.kpis?.openReportsCount ?? 0;
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (item) => {
    if (item.exact) return pathname === item.href;
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Mobile Drawer Backdrop */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Desktop & Mobile Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-slate-100 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-5 h-16 border-b border-slate-800">
          <Link
            href="/admin"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2.5"
          >
            <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-[var(--color-orange)] to-pink-500 flex items-center justify-center shadow-sm">
              <Camera className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="text-sm font-bold tracking-tight text-white leading-none">
                PixTale CMS
              </p>
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-amber-300 mt-0.5">
                <ShieldCheck className="h-3 w-3" />
                Admin Console
              </span>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
            aria-label="Tutup menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-[var(--color-orange)] text-white shadow-xs'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="flex-1">{item.label}</span>
                {item.showOpenReports && openReportsCount > 0 && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      active ? 'bg-white text-[var(--color-orange)]' : 'bg-red-500 text-white'
                    }`}
                  >
                    {openReportsCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-800 space-y-2.5">
          <Link
            href="/"
            className="flex items-center justify-center gap-2 w-full rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs font-semibold text-slate-100 hover:bg-slate-700 transition-colors"
          >
            <ExternalLink className="h-3.5 w-3.5 text-amber-400" />
            <span>Lihat Feed Member</span>
          </Link>

          <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-800/50 px-3 py-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <Avatar className="h-8 w-8 border border-slate-700 shrink-0">
                <AvatarImage
                  src={getImageUrl(user?.Profile?.avatarUrl)}
                  alt={user?.username}
                />
                <AvatarFallback className="bg-slate-700 text-amber-300 text-xs font-bold">
                  {getInitials(user?.username || 'AD')}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white truncate">
                  {user?.username || 'Admin'}
                </p>
                <p className="text-[10px] text-slate-400 truncate">{user?.email}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={logout}
              title="Keluar dari akun"
              className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-30 h-16 bg-white/90 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
              aria-label="Buka navigasi CMS"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-sm sm:text-base font-bold text-slate-900">
                {NAV_ITEMS.find((item) => isActive(item))?.label || 'Panel Admin CMS'}
              </h1>
              <p className="hidden sm:block text-[11px] text-slate-500">
                Pusat manajemen konten, moderasi komunitas, dan observabilitas PixTale
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button asChild variant="outline" size="sm" className="hidden sm:inline-flex gap-1.5 text-xs">
              <Link href="/">
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Lihat Feed Member</span>
              </Link>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={logout}
              className="gap-1.5 text-xs text-red-600 border-red-100 hover:bg-red-50"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Keluar</span>
            </Button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
