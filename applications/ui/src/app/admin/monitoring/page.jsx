'use client';

import {
  Activity,
  Cpu,
  Database,
  RefreshCw,
  Server,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useAdminActivities, useAdminMonitoring } from '@/hooks/useAdmin';

function formatUptime(seconds = 0) {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  if (hrs > 0) return `${hrs}j ${mins}m ${secs}d`;
  if (mins > 0) return `${mins}m ${secs}d`;
  return `${secs} detik`;
}

function statusBadgeClass(status) {
  if (status >= 500) return 'bg-red-50 text-red-700 border-red-200';
  if (status >= 400) return 'bg-amber-50 text-amber-700 border-amber-200';
  return 'bg-emerald-50 text-emerald-700 border-emerald-200';
}

export default function AdminMonitoringPage() {
  const {
    data: monitoring,
    isLoading: monLoading,
    isFetching: monFetching,
    refetch: refetchMonitoring,
  } = useAdminMonitoring();

  const {
    data: activityData,
    isLoading: actLoading,
    isFetching: actFetching,
    refetch: refetchActivities,
  } = useAdminActivities();

  const activities = activityData?.items || [];
  const isRefreshing = monFetching || actFetching;

  const handleRefreshAll = () => {
    refetchMonitoring();
    refetchActivities();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Observabilitas & Log HTTP</h2>
          <p className="text-xs text-slate-500">
            Pemantauan koneksi database, memori server API, dan riwayat 100 request terakhir (auto-refresh 15 detik).
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleRefreshAll}
          disabled={isRefreshing}
          className="gap-1.5 text-xs"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
          <span>Segarkan Sekarang</span>
        </Button>
      </div>

      {/* Metrics Cards */}
      {monLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <Skeleton key={idx} className="h-28 w-full rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-500">Status Database</p>
              <Database className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="mt-2 text-lg font-bold text-slate-900">
              {monitoring?.databaseReady ? 'Terhubung (Ready)' : 'Tidak Terhubung'}
            </p>
            <p className="mt-1 text-[11px] text-slate-400">
              Provider: <span className="font-semibold text-slate-600">{monitoring?.dbProvider || 'local'}</span>
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-500">Uptime Layanan</p>
              <Server className="h-4 w-4 text-blue-600" />
            </div>
            <p className="mt-2 text-lg font-bold text-slate-900">
              {formatUptime(monitoring?.uptimeSeconds ?? 0)}
            </p>
            <p className="mt-1 text-[11px] text-slate-400">
              {monitoring?.service || 'pixtale-api'} · env{' '}
              <span className="font-semibold text-slate-600">{monitoring?.environment || 'development'}</span>
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-500">Trafik HTTP</p>
              <Activity className="h-4 w-4 text-[var(--color-orange)]" />
            </div>
            <p className="mt-2 text-lg font-bold text-slate-900">
              {monitoring?.requests?.total ?? 0} Request
            </p>
            <p className="mt-1 text-[11px] text-slate-400">
              Error (≥400):{' '}
              <span className="font-semibold text-rose-600">
                {monitoring?.requests?.errors ?? 0}
              </span>
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-500">Memori Node.js</p>
              <Cpu className="h-4 w-4 text-purple-600" />
            </div>
            <p className="mt-2 text-lg font-bold text-slate-900">
              {monitoring?.memory?.rssMB ?? 0} MB RSS
            </p>
            <p className="mt-1 text-[11px] text-slate-400">
              Heap Used: <span className="font-semibold text-slate-600">{monitoring?.memory?.heapUsedMB ?? 0} MB</span>
            </p>
          </div>
        </div>
      )}

      {/* Recent HTTP Activities Table */}
      <section className="rounded-2xl border border-slate-200/80 bg-white shadow-2xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Log Aktivitas HTTP Terbaru</h3>
            <p className="text-[11px] text-slate-400">
              Menampilkan {activities.length} jejak request terakhir beserta X-Request-Id
            </p>
          </div>
        </div>

        {actLoading ? (
          <div className="p-5 space-y-2.5">
            {Array.from({ length: 8 }).map((_, idx) => (
              <Skeleton key={idx} className="h-10 w-full rounded-xl" />
            ))}
          </div>
        ) : activities.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-400">
            Belum ada aktivitas HTTP terekam.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Waktu</th>
                  <th className="px-4 py-3">Method</th>
                  <th className="px-4 py-3">Endpoint Path</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Durasi</th>
                  <th className="px-4 py-3">Request ID</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {activities.map((entry, index) => (
                  <tr key={`${entry.requestId || 'req'}-${index}`} className="hover:bg-slate-50/80">
                    <td className="px-4 py-2.5 text-slate-500 whitespace-nowrap font-mono text-[11px]">
                      {entry.timestamp
                        ? new Date(entry.timestamp).toLocaleTimeString('id-ID')
                        : '—'}
                    </td>
                    <td className="px-4 py-2.5">
                      <span className="inline-flex rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-700">
                        {entry.method}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 font-mono text-[11px] text-slate-800 max-w-md truncate">
                      {entry.path}
                    </td>
                    <td className="px-4 py-2.5">
                      <span
                        className={`inline-flex rounded-full border px-2 py-0.5 font-mono text-[11px] font-semibold ${statusBadgeClass(
                          entry.status
                        )}`}
                      >
                        {entry.status}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-slate-600 whitespace-nowrap font-mono text-[11px]">
                      {entry.durationMs ?? 0} ms
                    </td>
                    <td className="px-4 py-2.5 font-mono text-[10px] text-slate-400 whitespace-nowrap">
                      {entry.requestId || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
