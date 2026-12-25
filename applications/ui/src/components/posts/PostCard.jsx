'use client';

import { useState } from 'react';
import {
  ExternalLink,
  Flag,
  Link2,
  MessageCircle,
  MoreHorizontal,
  Pencil,
  Trash2,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { LikeButton } from './LikeButton';
import { BookmarkButton } from './BookmarkButton';
import { CaptionWithHashtags } from './CaptionWithHashtags';
import { PostMediaCarousel } from './PostMediaCarousel';
import { ReportDialog } from '@/components/reports/ReportDialog';
import { usePostModalStore } from '@/stores/postModalStore';
import { useAuthStore } from '@/stores/authStore';
import { useDeletePost } from '@/hooks/usePosts';
import { getInitials, getImageUrl, timeAgo } from '@/lib/utils';

export function PostCard({ post }) {
  const openPost = usePostModalStore((s) => s.openPost);
  const user = useAuthStore((s) => s.user);
  const router = useRouter();
  const deletePost = useDeletePost();
  const [reportOpen, setReportOpen] = useState(false);

  const isOwner = user?.id === post.userId;
  const isAdmin = user?.role === 'admin';

  const handleDelete = () => {
    if (confirm('Yakin mau hapus post ini?')) {
      deletePost.mutate(post.id);
    }
  };

  const handleCopyLink = (e) => {
    e?.stopPropagation?.();
    if (typeof window !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(`${window.location.origin}/posts/${post.id}`);
      toast.success('Link permalink post disalin ke clipboard');
    }
  };

  return (
    <>
      <motion.article
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="mb-4 rounded-2xl border border-gray-100 bg-white overflow-hidden shadow-2xs"
      >
        {/* Header Post */}
        <div className="flex items-center justify-between px-3.5 py-2.5">
          <Link
            href={`/users/${post.User?.username}`}
            className="flex items-center gap-2.5 hover:opacity-85 transition-opacity"
          >
            <Avatar className="h-8 w-8 ring-1 ring-gray-100">
              <AvatarImage
                src={getImageUrl(post.User?.Profile?.avatarUrl)}
                alt={post.User?.username}
              />
              <AvatarFallback className="text-xs bg-orange-50 text-[var(--color-orange)]">
                {post.User ? getInitials(post.User.username) : '?'}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="text-xs font-semibold text-[var(--color-navy)] leading-tight">
                {post.User?.username}
              </p>
              <p className="text-[10px] text-gray-400 leading-tight">
                @{post.User?.username}
                {post.createdAt ? ` · ${timeAgo(post.createdAt)}` : ''}
              </p>
            </div>
          </Link>

          <DropdownMenu>
            <DropdownMenuTrigger className="p-1 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 cursor-pointer">
              <MoreHorizontal className="h-4 w-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => router.push(`/posts/${post.id}`)}>
                <ExternalLink className="h-3.5 w-3.5 mr-2" /> Buka halaman post
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleCopyLink}>
                <Link2 className="h-3.5 w-3.5 mr-2" /> Copy link
              </DropdownMenuItem>
              {isOwner && (
                <DropdownMenuItem onClick={() => router.push(`/posts/${post.id}/edit`)}>
                  <Pencil className="h-3.5 w-3.5 mr-2" /> Edit post
                </DropdownMenuItem>
              )}
              {!isOwner && (
                <DropdownMenuItem
                  onClick={() => setReportOpen(true)}
                  className="text-amber-700"
                >
                  <Flag className="h-3.5 w-3.5 mr-2" /> Laporkan post
                </DropdownMenuItem>
              )}
              {(isOwner || isAdmin) && (
                <DropdownMenuItem onClick={handleDelete} className="text-red-600">
                  <Trash2 className="h-3.5 w-3.5 mr-2" /> Hapus post
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Carousel / Single Image Post */}
        <PostMediaCarousel
          post={post}
          onImageClick={() => openPost(post.id)}
          containerClassName="bg-black/5 max-h-[440px]"
          imageClassName="w-full object-cover max-h-[440px] transition-transform duration-300 group-hover:scale-[1.01]"
        />

        {/* Footer & Actions */}
        <div className="p-3.5">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <LikeButton postId={post.id} initialLiked={post.isLiked} />
              <motion.button
                whileTap={{ scale: 0.85 }}
                onClick={() => openPost(post.id)}
                className="text-[var(--color-navy)] hover:opacity-70 transition-opacity cursor-pointer"
                aria-label="View comments"
              >
                <MessageCircle className="h-5 w-5" />
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.85 }}
                onClick={handleCopyLink}
                className="text-[var(--color-navy)] hover:opacity-70 transition-opacity cursor-pointer"
                aria-label="Copy post link"
                title="Copy link"
              >
                <Link2 className="h-5 w-5" />
              </motion.button>
              <BookmarkButton postId={post.id} isBookmarked={post.isBookmarked} />
            </div>

            {post.Category && (
              <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[var(--color-blue)]/10 text-[var(--color-blue)]">
                {post.Category.name}
              </span>
            )}
          </div>

          <p className="text-xs font-bold text-[var(--color-navy)] mb-1">
            {post.likesCount ?? post.likedBy?.length ?? 0} suka
          </p>

          {post.caption && (
            <p className="text-xs text-[var(--color-navy)] leading-relaxed">
              <span className="font-bold mr-1.5">{post.User?.username}</span>
              <CaptionWithHashtags text={post.caption} />
            </p>
          )}

          <div className="mt-1.5 flex items-center justify-between">
            <button
              type="button"
              onClick={() => openPost(post.id)}
              className="text-[11px] text-gray-400 hover:text-gray-600 cursor-pointer"
            >
              Lihat semua komentar
            </button>
            <Link
              href={`/posts/${post.id}`}
              className="text-[11px] text-gray-400 hover:text-[var(--color-orange)]"
            >
              Detail →
            </Link>
          </div>
        </div>
      </motion.article>

      <ReportDialog
        open={reportOpen}
        onOpenChange={setReportOpen}
        targetType="post"
        targetId={post.id}
        targetLabel="Postingan"
      />
    </>
  );
}
