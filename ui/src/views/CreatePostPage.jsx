'use client';

import { useEffect, useState, useRef } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter, useParams } from 'next/navigation';
import { SendHorizonal, X, ImageIcon, Upload, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { createPostSchema } from '@/schemas/post.schema';
import { useCreatePost, usePost, useUpdatePost } from '@/hooks/usePosts';
import { useCategories } from '@/hooks/useCategories';
import { useAuthStore } from '@/stores/authStore';
import { uploadApi } from '@/api/upload.api';
import { getApiErrorMessage } from '@/api/axios';
import { getImageUrl } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';

const CAPTION_MAX = 2200;

export default function CreatePostPage() {
  const params = useParams();
  const id = params?.id;
  const isEditMode = !!id;
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const fileInputRef = useRef(null);

  const { data: existingPost, isLoading: postLoading } = usePost(isEditMode ? id : undefined);
  const { data: categories, isLoading: categoriesLoading } = useCategories();
  const createPost = useCreatePost();
  const updatePost = useUpdatePost(id ?? '');

  const [imagePreview, setImagePreview] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(createPostSchema),
    defaultValues: { caption: '', imageUrl: '', categoryId: undefined },
  });

  const caption = watch('caption') ?? '';
  const imageUrl = watch('imageUrl');

  // Guard kepemilikan: cegah user mengedit post milik orang lain
  useEffect(() => {
    if (isEditMode && existingPost && user) {
      const isOwner = existingPost.userId === user.id;
      const isAdmin = user.role === 'admin';
      if (!isOwner && !isAdmin) {
        toast.error('Anda tidak memiliki izin untuk mengedit post ini');
        router.replace('/');
      }
    }
  }, [isEditMode, existingPost, user, router]);

  // Isi ulang form kalau lagi mode edit dan data post-nya sudah terbaca
  useEffect(() => {
    if (isEditMode && existingPost) {
      reset({
        caption: existingPost.caption ?? '',
        imageUrl: existingPost.imageUrl ?? '',
        categoryId: existingPost.categoryId,
      });
      setImagePreview(getImageUrl(existingPost.imageUrl ?? ''));
    }
  }, [isEditMode, existingPost, reset]);

  useEffect(() => {
    if (imageUrl) {
      setImagePreview(getImageUrl(imageUrl));
    }
  }, [imageUrl]);

  const processFile = async (file) => {
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Hanya file gambar (JPG, PNG, WebP, GIF) yang diperbolehkan');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Ukuran file maksimal 5MB');
      return;
    }

    setIsUploading(true);
    try {
      const data = await uploadApi.uploadImage(file);
      // data.fileUrl: e.g. "/files/1729780000-12345.jpg"
      setValue('imageUrl', data.fileUrl, { shouldValidate: true });
      setImagePreview(getImageUrl(data.fileUrl));
      toast.success('Foto berhasil diunggah!');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (file) {
      await processFile(file);
    }
    e.target.value = '';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      await processFile(file);
    }
  };

  const isSubmitting = createPost.isPending || updatePost.isPending;

  const onSubmit = handleSubmit((values) => {
    if (!values.imageUrl && !imagePreview) {
      toast.error('Silakan unggah foto terlebih dahulu');
      return;
    }

    const payload = {
      caption: values.caption || undefined,
      imageUrl: values.imageUrl || undefined,
      categoryId: Number(values.categoryId),
    };

    if (isEditMode && id) {
      updatePost.mutate(payload, { onSuccess: () => router.push('/') });
    } else {
      createPost.mutate(payload, { onSuccess: () => router.push('/') });
    }
  });

  if (isEditMode && postLoading) {
    return (
      <div className="mx-auto max-w-xl space-y-4">
        <Skeleton className="h-10 w-64 mx-auto" />
        <Skeleton className="aspect-video w-full" />
      </div>
    );
  }

  if (isEditMode && existingPost && user && existingPost.userId !== user.id && user.role !== 'admin') {
    return null;
  }

  return (
    <div className="mx-auto max-w-xl">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-[var(--color-navy)]">{isEditMode ? 'Edit post' : 'Create new post'}</h1>
        <p className="text-sm text-gray-400 mt-1">Bagikan momen foto terbaikmu bersama PixTale ✨</p>
      </div>

      <form onSubmit={onSubmit} className="rounded-2xl border border-gray-200 bg-white p-6 space-y-6">
        <div className="space-y-3">
          <Label className="font-semibold text-[var(--color-navy)]">Foto / Gambar Post</Label>

          {/* Hidden file input untuk Multer upload */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={handleFileUpload}
          />

          {imagePreview ? (
            <div className="relative overflow-hidden rounded-xl border border-gray-200 group bg-black/5">
              <img
                src={imagePreview}
                alt="Preview"
                className="aspect-video w-full object-contain bg-black"
                onError={() => setImagePreview('')}
              />
              <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                >
                  <Upload className="h-4 w-4 mr-1.5" /> Ganti Foto
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={() => {
                    setImagePreview('');
                    setValue('imageUrl', '');
                  }}
                >
                  <X className="h-4 w-4 mr-1.5" /> Hapus
                </Button>
              </div>
            </div>
          ) : (
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`flex flex-col items-center justify-center aspect-video w-full rounded-xl border-2 border-dashed p-6 text-center cursor-pointer transition-colors ${
                isDragging
                  ? 'border-[var(--color-orange)] bg-orange-50/50'
                  : 'border-gray-300 bg-gray-50/60 hover:bg-gray-100/60'
              }`}
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-sm mb-3">
                {isUploading ? (
                  <Loader2 className="h-6 w-6 animate-spin text-[var(--color-orange)]" />
                ) : (
                  <ImageIcon className="h-6 w-6 text-[var(--color-orange)]" />
                )}
              </div>
              <p className="text-sm font-semibold text-[var(--color-navy)]">
                {isUploading ? 'Sedang mengunggah foto...' : 'Klik atau drag & drop foto ke sini'}
              </p>
              <p className="text-xs text-gray-400 mt-1">Mendukung format JPG, PNG, WebP, atau GIF (Maks. 5MB)</p>
            </div>
          )}
          {errors.imageUrl && <p className="text-xs text-red-500">{errors.imageUrl.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="caption" className="font-semibold text-[var(--color-navy)]">Tulis Caption</Label>
          <Textarea id="caption" rows={4} placeholder="Morning view never gets old ✨" {...register('caption')} />
          <div className="flex justify-between items-center">
            {errors.caption ? (
              <p className="text-xs text-red-500">{errors.caption.message}</p>
            ) : (
              <span />
            )}
            <span className="text-xs text-gray-400">
              {caption.length}/{CAPTION_MAX}
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <Label className="font-semibold text-[var(--color-navy)]">Pilih Kategori</Label>
          {categoriesLoading ? (
            <Skeleton className="h-11 w-full" />
          ) : (
            <Controller
              control={control}
              name="categoryId"
              render={({ field }) => (
                <Select value={field.value ? String(field.value) : undefined} onValueChange={(v) => field.onChange(Number(v))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih kategori post" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories?.map((cat) => (
                      <SelectItem key={cat.id} value={String(cat.id)}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          )}
          {errors.categoryId && <p className="text-xs text-red-500">{errors.categoryId.message}</p>}
        </div>

        <Button type="submit" className="w-full" size="lg" disabled={isSubmitting || isUploading}>
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin mr-2" /> Menyimpan...
            </>
          ) : (
            <>
              <SendHorizonal className="h-4 w-4 mr-2" /> {isEditMode ? 'Simpan Perubahan' : 'Bagikan Postingan'}
            </>
          )}
        </Button>
      </form>
    </div>
  );
}
