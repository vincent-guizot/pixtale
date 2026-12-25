'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Ban,
  CheckCircle2,
  ExternalLink,
  Flag,
  RefreshCw,
  Trash2,
  XCircle,
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { AdminPagination } from '@/components/admin/AdminPagination';
import { useAdminReports, useResolveAdminReport } from '@/hooks/useAdmin';
import { getImageUrl, getInitials, timeAgo } from '@/lib/utils';

const STATUS_TABS = [
  { value: 'open', label: 'Menunggu (Open)' },
  { value: 'resolved', label: 'Diselesaikan' },
  { value: 'dismissed', label: 'Ditolak' },
  { value: 'all', label: 'Semua' },
];

const REASON_LABELS = {
  spam: 'Spam',
  inappropriate: 'Tidak Pantas',
  harassment: 'Pelecehan',
  copyright: 'Hak Cipta',
  other: 'Lainnya',
};

const TARGET_LABELS = {
  post: 'Postingan',
  comment: 'Komentar',
  story: 'Story 24j',
  user: 'Akun User',
};

const DURATION_OPTIONS = [
  { value: '1', label: '1 Hari' },
  { value: '7', label: '7 Hari' },
  { value: '30', label: '30 Hari' },
  { value: 'permanent', label: 'Permanen' },
];

function renderTargetPreview(report) {
  const preview = report.targetPreview;
  if (!preview) {
    return (
      <span className="text-[11px] italic text-slate-400">
        Target #{report.targetId} sudah tidak tersedia / telah dihapus
      </span>
    );
  }

  if (report.targetType === 'post') {
    return (
      <Link
        href={`/posts/${preview.id}`}
        className="flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50 p-2 hover:bg-slate-100 transition-colors"
      >
        <img
          src={getImageUrl(preview.imageUrl)}
          alt="Post"
          className="h-10 w-10 rounded-lg object-cover shrink-0"
        />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-slate-800 line-clamp-1">
            {preview.caption || `Post #${preview.id}`}
          </p>
          <p className="text-[10px] text-slate-400">oleh @{preview.User?.username || 'user'}</p>
        </div>
        <ExternalLink className="h-3.5 w-3.5 text-slate-400 shrink-0" />
      </Link>
    );
  }

  if (report.targetType === 'comment') {
    return (
      <div className="rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-2">
        <p className="text-xs text-slate-800 line-clamp-2">&quot;{preview.message}&quot;</p>
        <p className="mt-0.5 text-[10px] text-slate-400">
          oleh @{preview.User?.username || 'user'} · pada Post #{preview.postId}
        </p>
      </div>
    );
  }

  if (report.targetType === 'story') {
    return (
      <div className="flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50 p-2">
        <img
          src={getImageUrl(preview.imageUrl)}
          alt="Story"
          className="h-10 w-10 rounded-lg object-cover shrink-0"
        />
        <div>
          <p className="text-xs font-semibold text-slate-800">Story #{preview.id}</p>
          <p className="text-[10px] text-slate-400">oleh @{preview.User?.username || 'user'}</p>
        </div>
      </div>
    );
  }

  // user target
  return (
    <Link
      href={`/users/${preview.username}`}
      className="flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50 p-2 hover:bg-slate-100 transition-colors"
    >
      <Avatar className="h-8 w-8 shrink-0">
        <AvatarImage src={getImageUrl(preview.Profile?.avatarUrl)} alt={preview.username} />
        <AvatarFallback className="text-[10px] bg-orange-50 text-[var(--color-orange)] font-bold">
          {getInitials(preview.username)}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold text-slate-800 truncate">
          @{preview.username}{' '}
          {preview.isSuspended && (
            <span className="ml-1 rounded bg-red-100 px-1.5 py-0.5 text-[9px] font-bold text-red-700">
              SUSPENDED
            </span>
          )}
        </p>
        <p className="text-[10px] text-slate-400 truncate">{preview.email}</p>
      </div>
      <ExternalLink className="h-3.5 w-3.5 text-slate-400 shrink-0" />
    </Link>
  );
}

export default function AdminReportsPage() {
  const [status, setStatus] = useState('open');
  const [targetType, setTargetType] = useState('');
  const [page, setPage] = useState(1);

  const [suspendReport, setSuspendReport] = useState(null);
  const [duration, setDuration] = useState('7');
  const [resolutionNote, setResolutionNote] = useState('');

  const { data, isLoading, isFetching, refetch } = useAdminReports({
    status,
    targetType: targetType || undefined,
    page,
    limit: 12,
  });
  const resolveReport = useResolveAdminReport();

  const reports = data?.items || [];
  const pagination = data?.pagination || null;

  const handleDismiss = (report) => {
    if (confirm(`Tolak laporan #${report.id}? Konten/akun tidak akan diubah.`)) {
      resolveReport.mutate({
        id: report.id,
        action: 'dismiss',
        resolutionNote: 'Tidak ditemukan pelanggaran pedoman komunitas',
      });
    }
  };

  const handleDeleteTarget = (report) => {
    if (
      confirm(
        `Hapus ${TARGET_LABELS[report.targetType] || report.targetType} #${report.targetId} dan selesaikan laporan ini?`
      )
    ) {
      resolveReport.mutate({
        id: report.id,
        action: 'delete_target',
        resolutionNote: `Konten dihapus karena melanggar (${REASON_LABELS[report.reason] || report.reason})`,
      });
    }
  };

  const handleSuspendSubmit = (e) => {
    e.preventDefault();
    if (!suspendReport) return;

    resolveReport.mutate(
      {
        id: suspendReport.id,
        action: 'suspend_user',
        durationDays: duration === 'permanent' ? null : Number(duration),
        resolutionNote:
          resolutionNote.trim() ||
          `Akun ditangguhkan akibat laporan (${REASON_LABELS[suspendReport.reason] || suspendReport.reason})`,
      },
      {
        onSuccess: () => {
          setSuspendReport(null);
          setDuration('7');
          setResolutionNote('');
        },
      }
    );
  };

  return (
    <div className="space-y-5">
      {/* Filter Toolbar */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => {
                  setStatus(tab.value);
                  setPage(1);
                }}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  status === tab.value
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <select
            value={targetType}
            onChange={(e) => {
              setTargetType(e.target.value);
              setPage(1);
            }}
            aria-label="Filter tipe target laporan"
            className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none focus:border-[var(--color-orange)]"
          >
            <option value="">Semua Target</option>
            <option value="post">Postingan</option>
            <option value="comment">Komentar</option>
            <option value="story">Story 24j</option>
            <option value="user">Akun User</option>
          </select>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => refetch()}
          disabled={isFetching}
          className="h-9 gap-1.5 text-xs"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </Button>
      </div>

      {/* Reports Queue */}
      <section className="rounded-2xl border border-slate-200/80 bg-white shadow-2xs overflow-hidden">
        {isLoading ? (
          <div className="p-5 space-y-3">
            {Array.from({ length: 5 }).map((_, idx) => (
              <Skeleton key={idx} className="h-24 w-full rounded-xl" />
            ))}
          </div>
        ) : reports.length === 0 ? (
          <div className="p-14 text-center space-y-2">
            <Flag className="h-7 w-7 text-slate-300 mx-auto" />
            <p className="text-xs font-medium text-slate-500">
              Tidak ada laporan pada filter ini.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {reports.map((report) => {
              const isOpen = report.status === 'open';
              return (
                <article
                  key={report.id}
                  className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-50/50 transition-colors"
                >
                  <div className="flex-1 space-y-2.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] font-bold text-slate-400">
                        #{report.id}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                          report.status === 'open'
                            ? 'bg-amber-100 text-amber-800'
                            : report.status === 'resolved'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {report.status}
                      </span>
                      <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-semibold text-blue-700">
                        {TARGET_LABELS[report.targetType] || report.targetType}
                      </span>
                      <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-[10px] font-semibold text-red-700">
                        {REASON_LABELS[report.reason] || report.reason}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        oleh <strong className="text-slate-600">@{report.reporter?.username || 'user'}</strong> ·{' '}
                        {report.createdAt ? `${timeAgo(report.createdAt)} lalu` : ''}
                      </span>
                    </div>

                    {report.description && (
                      <p className="text-xs text-slate-700 leading-relaxed">
                        Catatan pelapor: &quot;{report.description}&quot;
                      </p>
                    )}

                    <div className="max-w-lg">{renderTargetPreview(report)}</div>

                    {!isOpen && (
                      <p className="text-[11px] text-slate-500">
                        Keputusan oleh <strong>@{report.resolver?.username || 'admin'}</strong>:{' '}
                        {report.resolutionNote || '—'}
                      </p>
                    )}
                  </div>

                  {/* Moderation Action Buttons */}
                  {isOpen ? (
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {report.targetType !== 'user' && report.targetPreview && (
                        <Button
                          type="button"
                          size="sm"
                          disabled={resolveReport.isPending}
                          onClick={() => handleDeleteTarget(report)}
                          className="h-8 text-xs gap-1 bg-red-600 hover:bg-red-700 text-white"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Hapus Konten</span>
                        </Button>
                      )}

                      {report.targetPreview && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={resolveReport.isPending}
                          onClick={() => setSuspendReport(report)}
                          className="h-8 text-xs gap-1 text-amber-700 border-amber-200 hover:bg-amber-50"
                        >
                          <Ban className="h-3.5 w-3.5" />
                          <span>Suspend Akun</span>
                        </Button>
                      )}

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={resolveReport.isPending}
                        onClick={() => handleDismiss(report)}
                        className="h-8 text-xs gap-1 text-slate-600"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        <span>Tolak</span>
                      </Button>
                    </div>
                  ) : (
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 shrink-0">
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Tertangani</span>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}

        <AdminPagination pagination={pagination} onPageChange={setPage} />
      </section>

      {/* Suspend User from Report Dialog */}
      <Dialog
        open={Boolean(suspendReport)}
        onOpenChange={(open) => {
          if (!open) {
            setSuspendReport(null);
            setDuration('7');
            setResolutionNote('');
          }
        }}
      >
        <DialogContent className="w-[calc(100vw-2rem)] max-w-[420px] p-5 rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <Ban className="h-4 w-4 text-red-600" />
              <span>Tindak Lanjuti Laporan #{suspendReport?.id} — Suspend Akun</span>
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSuspendSubmit} className="space-y-4 mt-2">
            <div className="space-y-1.5">
              <Label className="text-xs">Durasi Penangguhan</Label>
              <div className="grid grid-cols-2 gap-2">
                {DURATION_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setDuration(opt.value)}
                    className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                      duration === opt.value
                        ? 'border-red-500 bg-red-50 text-red-700'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="report-resolution-note" className="text-xs">
                Catatan Keputusan Admin
              </Label>
              <Textarea
                id="report-resolution-note"
                value={resolutionNote}
                onChange={(e) => setResolutionNote(e.target.value)}
                placeholder="Catatan singkat keputusan moderasi..."
                rows={3}
                className="text-xs resize-none"
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSuspendReport(null)}
              >
                Batal
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={resolveReport.isPending}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                {resolveReport.isPending ? 'Memproses...' : 'Suspend & Selesaikan'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
