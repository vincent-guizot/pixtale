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
      <div className="w-full space-y-4">
        <Skeleton className="h-8 w-48 mx-auto" />
        <Skeleton className="aspect-video w-full rounded-2xl" />
      </div>
    );
  }

  if (isEditMode && existingPost && user && existingPost.userId !== user.id && user.role !== 'admin') {
    return null;
  }

  return (
    <div className="w-full">
      <div className="text-center mb-4">
        <h1 className="text-lg font-bold text-[var(--color-navy)]">
          {isEditMode ? 'Edit Postingan' : 'Buat Postingan Baru'}
        </h1>
        <p className="text-xs text-gray-400 mt-0.5">Bagikan momen foto terbaikmu bersama PixTale ✨</p>
      </div>

      <form onSubmit={onSubmit} className="rounded-2xl border border-gray-100 bg-white p-4 space-y-4 shadow-2xs">
        <div className="space-y-2">
          <Label className="text-xs font-semibold text-[var(--color-navy)]">Foto / Gambar Post</Label>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={handleFileUpload}
          />

          {imagePreview ? (
            <div className="relative overflow-hidden rounded-xl border border-gray-100 group bg-black/5">
              <img
                src={imagePreview}
                alt="Preview"
                className="aspect-square w-full object-contain bg-black"
                onError={() => setImagePreview('')}
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                  className="h-8 text-xs"
                >
                  <Upload className="h-3.5 w-3.5 mr-1" /> Ganti
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={() => {
                    setImagePreview('');
                    setValue('imageUrl', '');
                  }}
                  disabled={isUploading}
                  className="h-8 text-xs"
                >
                  <X className="h-3.5 w-3.5 mr-1" /> Hapus
                </Button>
              </div>
            </div>
          ) : (
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2 ${
                isDragging
                  ? 'border-[var(--color-orange)] bg-orange-50/50'
                  : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50/50'
              }`}
            >
              {isUploading ? (
                <div className="flex flex-col items-center gap-2 py-4 text-gray-500">
                  <Loader2 className="h-8 w-8 animate-spin text-[var(--color-orange)]" />
                  <p className="text-xs font-medium">Mengunggah foto...</p>
                </div>
              ) : (
                <>
                  <div className="h-12 w-12 rounded-full bg-orange-50 text-[var(--color-orange)] flex items-center justify-center">
                    <ImageIcon className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[var(--color-navy)]">
                      Klik atau seret foto ke sini
                    </p>
                    <p className="text-[11px] text-gray-400 mt-0.5">JPG, PNG, WebP, GIF (Maks. 5MB)</p>
                  </div>
                </>
              )}
            </div>
          )}

          {errors.imageUrl && (
            <p className="text-[11px] text-red-500 mt-1">{errors.imageUrl.message}</p>
          )}
        </div>

        {/* Kategori Post */}
        <div className="space-y-1.5">
          <Label htmlFor="category" className="text-xs font-semibold text-[var(--color-navy)]">
            Kategori
          </Label>
          <Controller
            name="categoryId"
            control={control}
            render={({ field }) => (
              <Select
                value={field.value ? String(field.value) : undefined}
                onValueChange={(val) => field.onChange(Number(val))}
              >
                <SelectTrigger id="category" className="w-full text-xs h-9">
                  <SelectValue placeholder="Pilih kategori post" />
                </SelectTrigger>
                <SelectContent>
                  {categoriesLoading ? (
                    <div className="p-2 text-center text-xs text-gray-400">Memuat kategori...</div>
                  ) : (
                    categories?.map((cat) => (
                      <SelectItem key={cat.id} value={String(cat.id)} className="text-xs">
                        {cat.name}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            )}
          />
          {errors.categoryId && (
            <p className="text-[11px] text-red-500 mt-0.5">{errors.categoryId.message}</p>
          )}
        </div>

        {/* Caption */}
        <div className="space-y-1.5">
          <div className="flex justify-between items-center">
            <Label htmlFor="caption" className="text-xs font-semibold text-[var(--color-navy)]">
              Caption
            </Label>
            <span
              className={`text-[10px] ${
                caption.length > CAPTION_MAX ? 'text-red-500 font-bold' : 'text-gray-400'
              }`}
            >
              {caption.length}/{CAPTION_MAX}
            </span>
          </div>

          <Textarea
            id="caption"
            placeholder="Tulis caption foto kamu di sini..."
            rows={3}
            className="resize-none text-xs"
            {...register('caption')}
          />
          {errors.caption && (
            <p className="text-[11px] text-red-500 mt-0.5">{errors.caption.message}</p>
          )}
        </div>

        <Button
          type="submit"
          className="w-full h-9 text-xs font-semibold"
          disabled={isSubmitting || isUploading}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
              Menyimpan...
            </>
          ) : (
            <>
              <SendHorizonal className="h-3.5 w-3.5 mr-1.5" />
              {isEditMode ? 'Simpan Perubahan' : 'Bagikan Post'}
            </>
          )}
        </Button>
      </form>
    </div>
  );
}
