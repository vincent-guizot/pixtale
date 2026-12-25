'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Ban,
  CheckCircle2,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { AdminPagination } from '@/components/admin/AdminPagination';
import {
  useAdminUsers,
  useDeleteAdminUser,
  useSuspendAdminUser,
  useUnsuspendAdminUser,
  useUpdateUserRole,
} from '@/hooks/useAdmin';
import { useAuthStore } from '@/stores/authStore';
import { getImageUrl, getInitials, timeAgo } from '@/lib/utils';

const DURATION_OPTIONS = [
  { value: '1', label: '1 Hari' },
  { value: '7', label: '7 Hari' },
  { value: '30', label: '30 Hari' },
  { value: 'permanent', label: 'Permanen' },
];

export default function AdminUsersPage() {
  const currentUser = useAuthStore((s) => s.user);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  const [suspendTarget, setSuspendTarget] = useState(null);
  const [duration, setDuration] = useState('7');
  const [reason, setReason] = useState('');

  const { data, isLoading, isFetching, refetch } = useAdminUsers({
    search: search || undefined,
    role: role || undefined,
    status: status || undefined,
    page,
    limit: 12,
  });
  const updateRole = useUpdateUserRole();
  const suspendUser = useSuspendAdminUser();
  const unsuspendUser = useUnsuspendAdminUser();
  const deleteUser = useDeleteAdminUser();

  const users = data?.items || [];
  const pagination = data?.pagination || null;

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const handleReset = () => {
    setSearchInput('');
    setSearch('');
    setRole('');
    setStatus('');
    setPage(1);
  };

  const handleToggleRole = (account) => {
    const nextRole = account.role === 'admin' ? 'user' : 'admin';
    const label = nextRole === 'admin' ? 'Admin CMS' : 'Member biasa';
    if (confirm(`Ubah role @${account.username} menjadi ${label}?`)) {
      updateRole.mutate({ id: account.id, role: nextRole });
    }
  };

  const handleSuspendSubmit = (e) => {
    e.preventDefault();
    if (!suspendTarget) return;
    suspendUser.mutate(
      {
        id: suspendTarget.id,
        durationDays: duration === 'permanent' ? null : Number(duration),
        reason: reason.trim() || undefined,
      },
      {
        onSuccess: () => {
          setSuspendTarget(null);
          setDuration('7');
          setReason('');
        },
      }
    );
  };

  const handleUnsuspend = (account) => {
    if (confirm(`Aktifkan kembali akun @${account.username}?`)) {
      unsuspendUser.mutate(account.id);
    }
  };

  const handleDelete = (account) => {
    if (
      confirm(
        `Hapus akun @${account.username} (${account.email}) beserta seluruh datanya? Tindakan ini tidak dapat dibatalkan.`
      )
    ) {
      deleteUser.mutate(account.id);
    }
  };

  return (
    <div className="space-y-5">
      {/* Filter Bar */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <form onSubmit={handleSearch} className="flex flex-1 flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Cari username, email, atau nama lengkap..."
              className="pl-9 h-9 text-xs"
            />
          </div>

          <select
            value={role}
            onChange={(e) => {
              setRole(e.target.value);
              setPage(1);
            }}
            aria-label="Filter role pengguna"
            className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none focus:border-[var(--color-orange)]"
          >
            <option value="">Semua Role</option>
            <option value="admin">Admin</option>
            <option value="user">Member (User)</option>
          </select>

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            aria-label="Filter status akun"
            className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none focus:border-[var(--color-orange)]"
          >
            <option value="">Semua Status</option>
            <option value="active">Aktif</option>
            <option value="suspended">Ditangguhkan</option>
          </select>

          <Button type="submit" size="sm" className="h-9 text-xs">
            Filter
          </Button>
          {(search || role || status) && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleReset}
              className="h-9 text-xs"
            >
              Reset
            </Button>
          )}
        </form>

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

      {/* Users Table */}
      <section className="rounded-2xl border border-slate-200/80 bg-white shadow-2xs overflow-hidden">
        {isLoading ? (
          <div className="p-5 space-y-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <Skeleton key={idx} className="h-14 w-full rounded-xl" />
            ))}
          </div>
        ) : users.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-400">
            Tidak ada pengguna yang cocok dengan filter pencarian.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Pengguna</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Post</th>
                  <th className="px-4 py-3">Role & Status</th>
                  <th className="px-4 py-3">Terdaftar</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {users.map((account) => {
                  const isSelf = Number(currentUser?.id) === Number(account.id);
                  const isAdminAccount = account.role === 'admin';
                  return (
                    <tr key={account.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-4 py-3">
                        <Link
                          href={`/users/${account.username}`}
                          className="flex items-center gap-2.5 hover:opacity-85"
                        >
                          <Avatar className="h-9 w-9 border border-slate-100 shrink-0">
                            <AvatarImage
                              src={getImageUrl(account.Profile?.avatarUrl)}
                              alt={account.username}
                            />
                            <AvatarFallback className="text-xs bg-orange-50 text-[var(--color-orange)] font-bold">
                              {getInitials(account.username)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-semibold text-slate-900">
                              {account.Profile?.fullName || account.username}
                              {isSelf && (
                                <span className="ml-1.5 rounded-md bg-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-slate-700">
                                  Anda
                                </span>
                              )}
                            </p>
                            <p className="text-[11px] text-slate-400">@{account.username}</p>
                          </div>
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{account.email}</td>
                      <td className="px-4 py-3 font-semibold text-slate-700">
                        {account.postsCount ?? 0}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-col items-start gap-1">
                          {isAdminAccount ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[10px] font-bold uppercase text-amber-800">
                              <ShieldCheck className="h-3 w-3" />
                              Admin
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-slate-600">
                              <UserCheck className="h-3 w-3" />
                              Member
                            </span>
                          )}

                          {account.isSuspended && (
                            <span
                              className="inline-flex items-center gap-1 rounded-full bg-red-50 border border-red-200 px-2 py-0.5 text-[10px] font-semibold text-red-700"
                              title={account.suspensionReason || 'Ditangguhkan'}
                            >
                              <Ban className="h-2.5 w-2.5" />
                              {account.suspendedUntil
                                ? `Suspend s/d ${new Date(account.suspendedUntil).toLocaleDateString('id-ID')}`
                                : 'Ban Permanen'}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                        {account.createdAt ? `${timeAgo(account.createdAt)} lalu` : '—'}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={isSelf || updateRole.isPending}
                            onClick={() => handleToggleRole(account)}
                            title={
                              isSelf
                                ? 'Tidak dapat mengubah role akun sendiri'
                                : 'Ubah hak akses role'
                            }
                            className="h-8 px-2.5 text-xs gap-1"
                          >
                            {isAdminAccount ? (
                              <>
                                <ShieldAlert className="h-3.5 w-3.5 text-amber-600" />
                                <span>Member</span>
                              </>
                            ) : (
                              <>
                                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                                <span>Admin</span>
                              </>
                            )}
                          </Button>

                          {!isAdminAccount &&
                            (account.isSuspended ? (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={unsuspendUser.isPending}
                                onClick={() => handleUnsuspend(account)}
                                className="h-8 px-2.5 text-xs gap-1 text-emerald-700 border-emerald-200 hover:bg-emerald-50"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                <span>Aktifkan</span>
                              </Button>
                            ) : (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={isSelf}
                                onClick={() => setSuspendTarget(account)}
                                className="h-8 px-2.5 text-xs gap-1 text-amber-700 border-amber-200 hover:bg-amber-50"
                              >
                                <Ban className="h-3.5 w-3.5" />
                                <span>Suspend</span>
                              </Button>
                            ))}

                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={isSelf || deleteUser.isPending}
                            onClick={() => handleDelete(account)}
                            title={
                              isSelf
                                ? 'Tidak dapat menghapus akun sendiri'
                                : 'Hapus pengguna'
                            }
                            className="h-8 px-2.5 text-xs gap-1 text-red-600 border-red-100 hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Hapus</span>
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <AdminPagination pagination={pagination} onPageChange={setPage} />
      </section>

      {/* Suspend Account Modal */}
      <Dialog
        open={Boolean(suspendTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setSuspendTarget(null);
            setDuration('7');
            setReason('');
          }
        }}
      >
        <DialogContent className="w-[calc(100vw-2rem)] max-w-[420px] p-5 rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <Ban className="h-4 w-4 text-red-600" />
              <span>Tangguhkan Akun @{suspendTarget?.username}</span>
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
              <Label htmlFor="suspend-reason" className="text-xs">
                Alasan Penangguhan
              </Label>
              <Textarea
                id="suspend-reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Contoh: Spam tautan berulang / pelanggaran pedoman komunitas"
                rows={3}
                className="text-xs resize-none"
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSuspendTarget(null)}
              >
                Batal
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={suspendUser.isPending}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                {suspendUser.isPending ? 'Memproses...' : 'Konfirmasi Suspend'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
