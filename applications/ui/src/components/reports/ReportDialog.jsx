'use client';

import { useState } from 'react';
import { Flag } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useCreateReport } from '@/hooks/useReports';

const REPORT_REASONS = [
  { value: 'spam', label: 'Spam atau promosi berulang' },
  { value: 'inappropriate', label: 'Konten tidak pantas / sensitif' },
  { value: 'harassment', label: 'Pelecehan atau ujaran kebencian' },
  { value: 'copyright', label: 'Pelanggaran hak cipta' },
  { value: 'other', label: 'Alasan lainnya' },
];

export function ReportDialog({ open, onOpenChange, targetType, targetId, targetLabel }) {
  const [reason, setReason] = useState('spam');
  const [description, setDescription] = useState('');
  const createReport = useCreateReport();

  const handleClose = (nextOpen) => {
    onOpenChange(nextOpen);
    if (!nextOpen) {
      setReason('spam');
      setDescription('');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!targetType || !targetId) return;

    createReport.mutate(
      {
        targetType,
        targetId: Number(targetId),
        reason,
        description: description.trim() || undefined,
      },
      {
        onSuccess: () => handleClose(false),
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="w-[calc(100vw-2rem)] max-w-[400px] p-5 rounded-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <Flag className="h-4 w-4 text-red-500" />
            <span>Laporkan {targetLabel || targetType}</span>
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-2">
            <Label className="text-xs font-semibold text-[var(--color-navy)]">
              Pilih alasan pelaporan
            </Label>
            <div className="space-y-1.5">
              {REPORT_REASONS.map((item) => (
                <label
                  key={item.value}
                  className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 text-xs cursor-pointer transition-colors ${
                    reason === item.value
                      ? 'border-[var(--color-orange)] bg-orange-50/50 text-[var(--color-navy)] font-semibold'
                      : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="report-reason"
                    value={item.value}
                    checked={reason === item.value}
                    onChange={() => setReason(item.value)}
                    className="accent-[var(--color-orange)]"
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="report-description" className="text-xs font-semibold text-[var(--color-navy)]">
              Catatan tambahan (opsional)
            </Label>
            <Textarea
              id="report-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={500}
              rows={3}
              placeholder="Jelaskan detail singkat pelanggaran agar tim moderasi lebih cepat menindak..."
              className="text-xs resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => handleClose(false)}>
              Batal
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={createReport.isPending}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {createReport.isPending ? 'Mengirim...' : 'Kirim Laporan'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
