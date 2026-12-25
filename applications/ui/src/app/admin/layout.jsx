'use client';

import { AdminRoute } from '@/components/layout/ProtectedRoute';
import { AdminLayout } from '@/components/admin/AdminLayout';

export default function AdminRootLayout({ children }) {
  return (
    <AdminRoute>
      <AdminLayout>{children}</AdminLayout>
    </AdminRoute>
  );
}
