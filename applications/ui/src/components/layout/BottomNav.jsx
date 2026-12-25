'use client';

import { Home, Search, PlusCircle, Heart, User } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useNotifications } from '@/hooks/useNotifications';

const navItems = [
  { href: '/', icon: Home, label: 'Home' },
  { href: '/explore', icon: Search, label: 'Explore' },
  { href: '/create', icon: PlusCircle, label: 'Create', isCreate: true },
  { href: '/notifications', icon: Heart, label: 'Notifications' },
  { href: '/profile', icon: User, label: 'Profile' },
];

export function BottomNav() {
  const pathname = usePathname();
  const { data: notifications } = useNotifications();
  const unreadCount = notifications?.filter((n) => !n.isRead).length ?? 0;

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[440px] z-40 border-t border-gray-200/80 bg-white/95 backdrop-blur-md">
      <div className="flex h-16 items-center justify-around px-2">
        {navItems.map(({ href, icon: Icon, label, isCreate }) => {
          const isActive = href === '/' ? pathname === '/' : pathname?.startsWith(href);

          if (isCreate) {
            return (
              <Link
                key={href}
                href={href}
                aria-label={label}
                className="relative flex items-center justify-center -mt-2 group"
              >
                <motion.div
                  whileTap={{ scale: 0.9 }}
                  className={cn(
                    'flex h-11 w-11 items-center justify-center rounded-2xl shadow-md transition-all',
                    isActive
                      ? 'bg-[var(--color-orange)] text-white shadow-orange-200'
                      : 'bg-[var(--color-navy)] text-white hover:bg-[var(--color-orange)]'
                  )}
                >
                  <Icon className="h-6 w-6" strokeWidth={2.5} />
                </motion.div>
              </Link>
            );
          }

          return (
            <Link
              key={href}
              href={href}
              aria-label={label}
              className={cn(
                'relative flex h-12 w-12 items-center justify-center rounded-xl transition-colors',
                isActive ? 'text-[var(--color-orange)]' : 'text-gray-400 hover:text-gray-600'
              )}
            >
              <motion.div whileTap={{ scale: 0.85 }} className="relative">
                <Icon className="h-6 w-6" strokeWidth={isActive ? 2.5 : 2} />
                {href === '/notifications' && unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--color-orange)] px-1 text-[10px] font-bold text-white shadow-xs">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </motion.div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
