'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/authStore';

const emptySubscribe = () => () => {};
function useIsHydrated() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

function FullscreenSpinner() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-offwhite)]">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--color-orange)] border-t-transparent" />
    </div>
  );
}

/**
 * Membungkus route yang butuh login (wajib login untuk seluruh halaman).
 */
export function ProtectedRoute({ children }) {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const hydrated = useIsHydrated();

  useEffect(() => {
    if (hydrated && !isAuthenticated) {
      router.replace('/login');
    }
  }, [hydrated, isAuthenticated, router]);

  if (!hydrated || !isAuthenticated) {
    return <FullscreenSpinner />;
  }

  return children;
}

/**
 * Halaman guest (/login & /register) hanya boleh diakses jika BELUM login.
 * Jika sudah login, admin diarahkan ke /admin dan member ke /.
 */
export function GuestRoute({ children }) {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const hydrated = useIsHydrated();

  useEffect(() => {
    if (hydrated && isAuthenticated) {
      router.replace(user?.role === 'admin' ? '/admin' : '/');
    }
  }, [hydrated, isAuthenticated, user?.role, router]);

  if (!hydrated || isAuthenticated) {
    return <FullscreenSpinner />;
  }

  return children;
}

/**
 * Membungkus route khusus Admin CMS (/admin/**).
 */
export function AdminRoute({ children }) {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const hydrated = useIsHydrated();

  useEffect(() => {
    if (!hydrated) return;
    if (!isAuthenticated) {
      router.replace('/login');
    } else if (user?.role !== 'admin') {
      router.replace('/');
    }
  }, [hydrated, isAuthenticated, user?.role, router]);

  if (!hydrated || !isAuthenticated || user?.role !== 'admin') {
    return <FullscreenSpinner />;
  }

  return children;
}
