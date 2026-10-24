'use client';

import { Header } from './Header';
import { BottomNav } from './BottomNav';
import { PageTransition } from './PageTransition';

export function AppLayout({ children }) {
  return (
    <div className="flex flex-col h-full w-full bg-[var(--color-offwhite)] overflow-hidden">
      <Header />
      <main className="flex-1 overflow-y-auto overflow-x-hidden scrollbar-hide px-3.5 py-3">
        <PageTransition>{children}</PageTransition>
      </main>
      <BottomNav />
    </div>
  );
}
