'use client';

import { Heart } from 'lucide-react';
import Link from 'next/link';
import { Logo } from './Logo';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuthStore } from '@/stores/authStore';
import { useLogout } from '@/hooks/useAuth';
import { useNotifications } from '@/hooks/useNotifications';
import { getInitials, getImageUrl } from '@/lib/utils';

export function Header() {
  const user = useAuthStore((s) => s.user);
  const logout = useLogout();
  const { data: notifications } = useNotifications();
  const unreadCount = notifications?.filter((n) => !n.isRead).length ?? 0;

  return (
    <header className="shrink-0 z-30 h-14 bg-white/95 backdrop-blur-md border-b border-gray-100 px-4 flex items-center justify-between">
      <Logo size="sm" />

      <div className="flex items-center gap-1">
        <Link
          href="/notifications"
          aria-label="Notifications"
          className="relative flex h-10 w-10 items-center justify-center rounded-xl text-[var(--color-navy)] hover:bg-gray-100 transition-colors"
        >
          <Heart className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute top-2 right-2 flex h-2 w-2 rounded-full bg-[var(--color-orange)] ring-2 ring-white" />
          )}
        </Link>

        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center gap-1 rounded-full outline-none cursor-pointer p-0.5 hover:ring-2 hover:ring-[var(--color-orange)]/40 transition-all">
            <Avatar className="h-8 w-8 border border-gray-200">
              <AvatarImage src={getImageUrl(user?.Profile?.avatarUrl)} alt={user?.username} />
              <AvatarFallback className="text-xs bg-orange-50 text-[var(--color-orange)] font-bold">
                {user ? getInitials(user.username) : '?'}
              </AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48 shadow-lg rounded-2xl p-1.5">
            <div className="px-3 py-2">
              <p className="text-sm font-semibold text-[var(--color-navy)] truncate">{user?.username}</p>
              <p className="text-xs text-gray-400 truncate">{user?.email}</p>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/profile" className="cursor-pointer rounded-xl">
                Profil Saya
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={logout} className="text-red-600 cursor-pointer rounded-xl">
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
