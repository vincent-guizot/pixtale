'use client';

import { Header } from './Header';
import { BottomNav } from './BottomNav';
import { PageTransition } from './PageTransition';

export function AppLayout({ children }) {
  return (
    <div className="min-h-screen bg-neutral-100 flex justify-center">
      {/* Mobile App Shell Container: Proporsional di Desktop maupun Mobile */}
      <div className="relative flex flex-col w-full max-w-[440px] min-h-screen bg-white sm:border-x sm:border-gray-200/80 sm:shadow-xl">
        <Header />
        <main className="flex-1 w-full px-4 pt-3 pb-24">
          <PageTransition>{children}</PageTransition>
        </main>
        <BottomNav />
      </div>
    </div>
  );
}
