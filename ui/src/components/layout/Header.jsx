'use client';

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
import { getInitials, getImageUrl } from '@/lib/utils';

export function Header() {
  const user = useAuthStore((s) => s.user);
  const logout = useLogout();

  return (
    <header className="sticky top-0 z-30 w-full border-b border-gray-100 bg-white/95 backdrop-blur-md">
      <div className="flex h-14 w-full items-center justify-between px-4">
        {/* Logo Brand */}
        <Logo size="sm" />

        {/* Right Action: Profil & Pengaturan */}
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center rounded-full outline-none cursor-pointer transition-transform hover:scale-105">
              <Avatar className="h-8 w-8 border border-gray-200 shadow-xs">
                <AvatarImage src={getImageUrl(user?.Profile?.avatarUrl)} alt={user?.username} />
                <AvatarFallback className="text-xs bg-orange-50 text-[var(--color-orange)] font-bold">
                  {user ? getInitials(user.username) : '?'}
                </AvatarFallback>
              </Avatar>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              <div className="px-3 py-2">
                <p className="text-sm font-semibold text-[var(--color-navy)] truncate">{user?.username}</p>
                <p className="text-xs text-gray-400 truncate">{user?.email}</p>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/profile" className="cursor-pointer">
                  Profil Saya
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/create" className="cursor-pointer">
                  Buat Postingan Baru
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={logout} className="text-red-600 cursor-pointer">
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
