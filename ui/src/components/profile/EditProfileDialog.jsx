'use client';

import { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Camera, Loader2, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { updateProfileSchema } from '@/schemas/profile.schema';
import { useUpdateProfile } from '@/hooks/useProfile';
import { uploadApi } from '@/api/upload.api';
import { getApiErrorMessage } from '@/api/axios';
import { getInitials, getImageUrl } from '@/lib/utils';

export function EditProfileDialog({ profile }) {
  const [open, setOpen] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState(profile?.avatarUrl ? getImageUrl(profile.avatarUrl) : '');
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);
  const updateProfile = useUpdateProfile();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      fullName: profile.fullName ?? '',
      bio: profile.bio ?? '',
      avatarUrl: profile.avatarUrl ?? '',
    },
  });

  const handleAvatarFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Hanya file gambar yang diperbolehkan');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Ukuran avatar maksimal 5MB');
      return;
    }

    setIsUploading(true);
    try {
      const data = await uploadApi.uploadImage(file);
      setValue('avatarUrl', data.fileUrl, { shouldValidate: true });
      setAvatarPreview(getImageUrl(data.fileUrl));
      toast.success('Foto profil berhasil diunggah!');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  const onSubmit = handleSubmit((values) => {
    updateProfile.mutate(values, {
      onSuccess: () => {
        toast.success('Profil berhasil diperbarui!');
        setOpen(false);
      },
    });
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="w-full h-9 rounded-xl text-xs font-semibold">
          Edit Profil
        </Button>
      </DialogTrigger>
      <DialogContent className="w-[calc(100%-1.5rem)] max-w-[390px] rounded-3xl p-5 max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Profil</DialogTitle>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-5 mt-2">
          {/* Avatar Upload Section */}
          <div className="flex flex-col items-center justify-center gap-3 py-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              onChange={handleAvatarFile}
            />

            <div
              onClick={() => fileInputRef.current?.click()}
              className="relative cursor-pointer group rounded-full overflow-hidden"
            >
              <Avatar className="h-24 w-24 border-2 border-gray-200">
                <AvatarImage src={avatarPreview || undefined} alt="Avatar" />
                <AvatarFallback className="text-xl">
                  {getInitials(profile?.fullName || 'U')}
                </AvatarFallback>
              </Avatar>

              <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity">
                {isUploading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <>
                    <Camera className="h-5 w-5" />
                    <span className="text-[10px] mt-0.5 font-medium">Ubah Foto</span>
                  </>
                )}
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="text-xs h-8"
            >
              {isUploading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" /> Mengunggah...
                </>
              ) : (
                <>
                  <Upload className="h-3.5 w-3.5 mr-1.5" /> Pilih Foto Profil
                </>
              )}
            </Button>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="fullName">Nama Lengkap</Label>
            <Input id="fullName" placeholder="Nama lengkap kamu" {...register('fullName')} />
            {errors.fullName && <p className="text-xs text-red-500">{errors.fullName.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="bio">Bio</Label>
            <Textarea id="bio" placeholder="Ceritakan sedikit tentang dirimu..." rows={3} {...register('bio')} />
            {errors.bio && <p className="text-xs text-red-500">{errors.bio.message}</p>}
          </div>

          <Button type="submit" className="w-full" disabled={updateProfile.isPending || isUploading}>
            {updateProfile.isPending ? 'Menyimpan...' : 'Simpan Perubahan'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
