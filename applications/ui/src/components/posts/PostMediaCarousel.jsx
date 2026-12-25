'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getImageUrl } from '@/lib/utils';

export function resolvePostMedia(post) {
  if (Array.isArray(post?.media) && post.media.length > 0) {
    return post.media
      .slice()
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
      .map((item) => item.imageUrl)
      .filter(Boolean);
  }
  if (post?.imageUrl) {
    return [post.imageUrl];
  }
  return [];
}

export function PostMediaCarousel({
  post,
  onImageClick,
  imageClassName = 'w-full object-cover max-h-[440px]',
  containerClassName = 'bg-black/5 max-h-[440px]',
}) {
  const images = resolvePostMedia(post);
  const [activeIndex, setActiveIndex] = useState(0);

  if (images.length === 0) {
    return null;
  }

  const safeIndex = Math.min(activeIndex, images.length - 1);
  const hasMultiple = images.length > 1;

  const handlePrev = (e) => {
    e.stopPropagation();
    setActiveIndex((idx) => (idx > 0 ? idx - 1 : images.length - 1));
  };

  const handleNext = (e) => {
    e.stopPropagation();
    setActiveIndex((idx) => (idx + 1 < images.length ? idx + 1 : 0));
  };

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden select-none ${containerClassName} ${
        onImageClick ? 'cursor-pointer group' : ''
      }`}
      onClick={onImageClick}
    >
      <img
        src={getImageUrl(images[safeIndex])}
        alt={post?.caption ? `${post.caption} (${safeIndex + 1}/${images.length})` : `Post media ${safeIndex + 1}`}
        className={imageClassName}
        loading="lazy"
      />

      {hasMultiple && (
        <>
          <span className="absolute top-2.5 right-2.5 rounded-full bg-black/65 backdrop-blur-xs px-2.5 py-0.5 text-[10px] font-semibold text-white">
            {safeIndex + 1}/{images.length}
          </span>

          <button
            type="button"
            onClick={handlePrev}
            aria-label="Foto sebelumnya"
            className="absolute left-2 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/75 transition-colors cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Foto berikutnya"
            className="absolute right-2 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/75 transition-colors cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          <div className="absolute bottom-2.5 inset-x-0 flex items-center justify-center gap-1.5">
            {images.map((url, idx) => (
              <button
                key={`${url}-${idx}`}
                type="button"
                aria-label={`Lihat foto ${idx + 1}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIndex(idx);
                }}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  idx === safeIndex ? 'w-4 bg-[var(--color-orange)]' : 'w-1.5 bg-white/75'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
