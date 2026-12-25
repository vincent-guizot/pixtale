import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { reportsApi } from '@/api/reports.api';
import { getApiErrorMessage } from '@/api/axios';

export function useCreateReport() {
  return useMutation({
    mutationFn: (payload) => reportsApi.create(payload),
    onSuccess: () => {
      toast.success('Laporan berhasil dikirim ke tim moderasi');
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error));
    },
  });
}
