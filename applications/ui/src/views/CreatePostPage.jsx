'use client';

import { useEffect, useRef, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter, useParams } from 'next/navigation';
import {
  ChevronLeft,
  ChevronRight,
  ImageIcon,
  Loader2,
  Plus,
  SendHorizonal,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { createPostSchema } from '@/schemas/post.schema';
import { useCreatePost, usePost, useUpdatePost } from '@/hooks/usePosts';
import { useCategories } from '@/hooks/useCategories';
import { useAuthStore } from '@/stores/authStore';
import { uploadApi } from '@/api/upload.api';
import { getApiErrorMessage } from '@/api/axios';
import { getImageUrl } from '@/lib/utils';
import { resolvePostMedia } from '@/components/posts/PostMediaCarousel';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';

const CAPTION_MAX = 2200;
const MAX_CAROUSEL_PHOTOS = 5;

export default function CreatePostPage() {
  const params = useParams();
  const id = params?.id;
  const isEditMode = Boolean(id);
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const fileInputRef = useRef(null);

  const { data: existingPost, isLoading: postLoading } = usePost(isEditMode ? id : undefined);
  const { data: categories, isLoading: categoriesLoading } = useCategories();
  const createPost = useCreatePost();
  const updatePost = useUpdatePost(id ?? '');

  const [mediaList, setMediaList] = useState([]);
  const [activeIdx, setActiveIdx] = useState(0);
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

  useEffect(() => {
    if (isEditMode && existingPost) {
      const existingMedia = resolvePostMedia(existingPost);
      reset({
        caption: existingPost.caption ?? '',
        imageUrl: existingMedia[0] ?? '',
        categoryId: existingPost.categoryId,
      });
      setMediaList(existingMedia);
      setActiveIdx(0);
    }
  }, [isEditMode, existingPost, reset]);

  const syncMediaList = (nextList) => {
    setMediaList(nextList);
    setValue('imageUrl', nextList[0] ?? '', { shouldValidate: true });
    setActiveIdx((prev) => Math.min(prev, Math.max(0, nextList.length - 1)));
  };

  const processFiles = async (rawFiles) => {
    const incoming = Array.from(rawFiles || []);
    if (incoming.length === 0) return;

    const remainingSlots = MAX_CAROUSEL_PHOTOS - mediaList.length;
    if (remainingSlots <= 0) {
      toast.error(`Maksimal ${MAX_CAROUSEL_PHOTOS} foto per postingan`);
      return;
    }

    const filesToUpload = incoming.slice(0, remainingSlots);
    if (incoming.length > remainingSlots) {
      toast.info(`Hanya ${remainingSlots} foto pertama yang ditambahkan (maks ${MAX_CAROUSEL_PHOTOS} foto)`);
    }

    for (const file of filesToUpload) {
      if (!file.type.startsWith('image/')) {
        toast.error(`"${file.name}" bukan file gambar yang didukung`);
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`"${file.name}" melebihi batas ukuran 5MB`);
        return;
      }
    }

    setIsUploading(true);
    try {
      const uploadedUrls = [];
      for (const file of filesToUpload) {
        const data = await uploadApi.uploadImage(file);
        uploadedUrls.push(data.fileUrl);
      }
      const nextList = [...mediaList, ...uploadedUrls];
      syncMediaList(nextList);
      setActiveIdx(nextList.length - 1);
      toast.success(
        uploadedUrls.length > 1
          ? `${uploadedUrls.length} foto berhasil diunggah!`
          : 'Foto berhasil diunggah!'
      );
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileUpload = async (e) => {
    await processFiles(e.target.files);
    e.target.value = '';
  };

  const handleMove = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= mediaList.length) return;
    const next = [...mediaList];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    syncMediaList(next);
    setActiveIdx(target);
  };

  const handleRemove = (index) => {
    const next = mediaList.filter((_, idx) => idx !== index);
    syncMediaList(next);
  };

  const isSubmitting = createPost.isPending || updatePost.isPending;

  const onSubmit = handleSubmit((values) => {
    if (mediaList.length === 0) {
      toast.error('Silakan unggah minimal 1 foto terlebih dahulu');
      return;
    }

    const payload = {
      caption: values.caption || undefined,
      imageUrl: mediaList[0],
      mediaUrls: mediaList,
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

  if (
    isEditMode &&
    existingPost &&
    user &&
    existingPost.userId !== user.id &&
    user.role !== 'admin'
  ) {
    return null;
  }

  const currentPreview = mediaList[activeIdx] ? getImageUrl(mediaList[activeIdx]) : '';

  return (
    <div className="w-full">
      <div className="text-center mb-4">
        <h1 className="text-lg font-bold text-[var(--color-navy)]">
          {isEditMode ? 'Edit Postingan' : 'Buat Postingan Baru'}
        </h1>
        <p className="text-xs text-gray-400 mt-0.5">
          Unggah hingga {MAX_CAROUSEL_PHOTOS} foto (Carousel) & gunakan #hashtag atau @mention ✨
        </p>
      </div>

      <form
        onSubmit={onSubmit}
        className="rounded-2xl border border-gray-100 bg-white p-4 space-y-4 shadow-2xs"
      >
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <Label className="text-xs font-semibold text-[var(--color-navy)]">
              Foto Post ({mediaList.length}/{MAX_CAROUSEL_PHOTOS})
            </Label>
            {mediaList.length > 0 && mediaList.length < MAX_CAROUSEL_PHOTOS && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isUploading}
                onClick={() => fileInputRef.current?.click()}
                className="h-7 px-2.5 text-[11px] gap-1"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Tambah Foto</span>
              </Button>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={handleFileUpload}
          />

          {currentPreview ? (
            <div className="space-y-2.5">
              <div className="relative overflow-hidden rounded-xl border border-gray-100 bg-black">
                <img
                  src={currentPreview}
                  alt={`Preview ${activeIdx + 1}`}
                  className="aspect-square w-full object-contain"
                />
                {mediaList.length > 1 && (
                  <span className="absolute top-2.5 right-2.5 rounded-full bg-black/65 px-2.5 py-0.5 text-[10px] font-semibold text-white">
                    {activeIdx + 1}/{mediaList.length}
                  </span>
                )}
                {activeIdx === 0 && (
                  <span className="absolute top-2.5 left-2.5 rounded-full bg-[var(--color-orange)] px-2 py-0.5 text-[10px] font-bold text-white">
                    Sampul
                  </span>
                )}
              </div>

              {/* Carousel Thumbnail Strip + Reorder */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {mediaList.map((url, idx) => (
                  <div
                    key={`${url}-${idx}`}
                    className={`relative shrink-0 rounded-xl border-2 p-0.5 transition-colors ${
                      idx === activeIdx ? 'border-[var(--color-orange)]' : 'border-gray-200'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setActiveIdx(idx)}
                      className="block h-14 w-14 overflow-hidden rounded-lg cursor-pointer"
                    >
                      <img
                        src={getImageUrl(url)}
                        alt={`Slide ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRemove(idx)}
                      aria-label={`Hapus foto ${idx + 1}`}
                      className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-red-600 text-white flex items-center justify-center shadow-xs hover:bg-red-700 cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>

                    {mediaList.length > 1 && (
                      <div className="mt-1 flex items-center justify-between px-0.5">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMove(idx, -1)}
                          aria-label="Geser ke kiri"
                          className="text-gray-400 hover:text-gray-700 disabled:opacity-30 cursor-pointer"
                        >
                          <ChevronLeft className="h-3.5 w-3.5" />
                        </button>
                        <span className="text-[9px] font-bold text-gray-400">{idx + 1}</span>
                        <button
                          type="button"
                          disabled={idx === mediaList.length - 1}
                          onClick={() => handleMove(idx, 1)}
                          aria-label="Geser ke kanan"
                          className="text-gray-400 hover:text-gray-700 disabled:opacity-30 cursor-pointer"
                        >
                          <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                ))}

                {mediaList.length < MAX_CAROUSEL_PHOTOS && (
                  <button
                    type="button"
                    disabled={isUploading}
                    onClick={() => fileInputRef.current?.click()}
                    className="h-14 w-14 shrink-0 rounded-xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center text-gray-400 hover:border-[var(--color-orange)] hover:text-[var(--color-orange)] cursor-pointer"
                  >
                    {isUploading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Plus className="h-5 w-5" />
                    )}
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={(e) => {
                e.preventDefault();
                setIsDragging(false);
              }}
              onDrop={async (e) => {
                e.preventDefault();
                setIsDragging(false);
                await processFiles(e.dataTransfer.files);
              }}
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
                      Klik atau seret 1–{MAX_CAROUSEL_PHOTOS} foto ke sini
                    </p>
                    <p className="text-[11px] text-gray-400 mt-0.5">
                      JPG, PNG, WebP, GIF (Maks. 5MB per foto)
                    </p>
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
            placeholder="Tulis caption foto kamu, tambahkan #hashtag atau @mention teman..."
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
