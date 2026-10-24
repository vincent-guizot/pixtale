'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function NotFoundPage() {
  return (
    <div className="h-full w-full flex flex-col items-center justify-center gap-4 text-center p-6 bg-white">
      <h1 className="text-6xl font-black text-[var(--color-orange)]">404</h1>
      <p className="text-sm text-gray-500">Halaman yang kamu cari nggak ketemu.</p>
      <Button asChild className="rounded-xl">
        <Link href="/">Balik ke Home</Link>
      </Button>
    </div>
  );
}
