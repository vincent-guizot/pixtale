'use client';

import { ProtectedRoute } from '@/components/layout/ProtectedRoute';
import { AppLayout } from '@/components/layout/AppLayout';
import PostDetailPage from '@/views/PostDetailPage';

export default function PostDetailRoute() {
  return (
    <ProtectedRoute>
      <AppLayout>
        <PostDetailPage />
      </AppLayout>
    </ProtectedRoute>
  );
}
