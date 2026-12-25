'use client';

import { useMemo, useState } from 'react';
import { useNotifications, useMarkAllNotificationsAsRead, useMarkNotificationAsRead } from '@/hooks/useNotifications';
import { NotificationItem } from '@/components/notifications/NotificationItem';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';

export default function NotificationsPage() {
  const { data: notifications, isLoading } = useNotifications();
  const markAsRead = useMarkNotificationAsRead();
  const markAllAsRead = useMarkAllNotificationsAsRead();
  const [tab, setTab] = useState('all');

  const filtered = useMemo(() => {
    if (!notifications) return [];
    if (tab === 'all') return notifications;
    return notifications.filter((n) => n.type === tab);
  }, [notifications, tab]);

  const hasUnread = (notifications?.filter((n) => !n.isRead).length ?? 0) > 0;

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-3">
        <h1 className="text-lg font-bold text-[var(--color-navy)]">Notifikasi</h1>
        {hasUnread && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => markAllAsRead.mutate()}
            disabled={markAllAsRead.isPending}
            className="text-xs text-[var(--color-orange)] hover:text-orange-600 h-8 px-2"
          >
            Tandai semua dibaca
          </Button>
        )}
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v)}>
        <TabsList className="w-full grid grid-cols-4 h-9 p-0.5 bg-gray-100/80 rounded-xl mb-3">
          <TabsTrigger value="all" className="text-xs rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-xs">Semua</TabsTrigger>
          <TabsTrigger value="like" className="text-xs rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-xs">Likes</TabsTrigger>
          <TabsTrigger value="comment" className="text-xs rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-xs">Komentar</TabsTrigger>
          <TabsTrigger value="follow" className="text-xs rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-xs">Follows</TabsTrigger>
        </TabsList>

        <TabsContent value={tab}>
          {isLoading ? (
            <div className="space-y-3 mt-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-3 py-1">
                  <Skeleton className="h-10 w-10 rounded-full shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <Skeleton className="h-3.5 w-3/4" />
                    <Skeleton className="h-3 w-1/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-200 py-12 px-4 text-center text-xs text-gray-400">
              Belum ada notifikasi di kategori ini.
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {filtered.map((notification) => (
                <NotificationItem
                  key={notification.id}
                  notification={notification}
                  onMarkRead={(id) => markAsRead.mutate(id)}
                />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
