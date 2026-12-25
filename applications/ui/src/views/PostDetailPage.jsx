'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Flag, Link2, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { LikeButton } from '@/components/posts/LikeButton';
import { BookmarkButton } from '@/components/posts/BookmarkButton';
import { CaptionWithHashtags } from '@/components/posts/CaptionWithHashtags';
import { PostMediaCarousel } from '@/components/posts/PostMediaCarousel';
import { CommentThreadList } from '@/components/posts/CommentThreadList';
import { CommentForm } from '@/components/posts/CommentForm';
import { ReportDialog } from '@/components/reports/ReportDialog';
import { usePost, useDeletePost } from '@/hooks/usePosts';
import { useCreateComment, useDeleteComment } from '@/hooks/useComments';
import { useAuthStore } from '@/stores/authStore';
import { getInitials, getImageUrl, timeAgo } from '@/lib/utils';

export default function PostDetailPage() {
  const params = useParams();
  const router = useRouter();
  const rawId = Array.isArray(params?.id) ? params.id[0] : params?.id;
  const numericId = rawId ? Number(rawId) : undefined;

  const [replyTarget, setReplyTarget] = useState(null);
  const [reportTarget, setReportTarget] = useState(null);

  const user = useAuthStore((s) => s.user);
  const { data: post, isLoading, isError } = usePost(rawId);
  const deletePost = useDeletePost();
  const createComment = useCreateComment(numericId ?? 0);
  const deleteComment = useDeleteComment(numericId ?? 0);

  const handleCopyLink = () => {
    if (!post) return;
    if (typeof window !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(`${window.location.origin}/posts/${post.id}`);
      toast.success('Link permalink post disalin ke clipboard');
    }
  };

  const handleDelete = () => {
    if (!post) return;
    if (confirm('Yakin mau hapus post ini?')) {
      deletePost.mutate(post.id, {
        onSuccess: () => {
          router.push('/');
        },
      });
    }
  };

  if (isLoading) {
    return (
      <div className="w-full space-y-4">
        <div className="flex items-center gap-3">
          <Skeleton className="h-8 w-8 rounded-full" />
          <Skeleton className="h-5 w-36" />
        </div>
        <Skeleton className="aspect-square w-full rounded-2xl" />
        <Skeleton className="h-24 w-full rounded-2xl" />
      </div>
    );
  }

  if (isError || !post) {
    return (
      <div className="rounded-2xl border border-dashed border-gray-200 bg-white p-8 text-center space-y-3">
        <p className="text-sm font-semibold text-[var(--color-navy)]">
          Postingan tidak ditemukan
        </p>
        <p className="text-xs text-gray-400">
          Postingan ini mungkin sudah dihapus atau tautannya tidak valid.
        </p>
        <Button asChild variant="outline" size="sm">
          <Link href="/">Kembali ke Feed</Link>
        </Button>
      </div>
    );
  }

  const isOwner = user?.id === post.userId;
  const isAdmin = user?.role === 'admin';
  const isLiked = Boolean(
    post.isLiked || (post.likedBy && user && post.likedBy.some((u) => u.id === user.id))
  );

  return (
    <div className="w-full space-y-3">
      {/* Top Navigation Bar */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-navy)] hover:text-[var(--color-orange)] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali</span>
        </button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleCopyLink}
          className="h-8 text-xs gap-1.5"
        >
          <Link2 className="h-3.5 w-3.5" />
          <span>Salin Link</span>
        </Button>
      </div>

      {/* Main Post Permalink Card */}
      <article className="rounded-2xl border border-gray-100 bg-white overflow-hidden shadow-2xs">
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
          <Link
            href={`/users/${post.User?.username}`}
            className="flex items-center gap-2.5 hover:opacity-85 transition-opacity min-w-0"
          >
            <Avatar className="h-9 w-9 ring-1 ring-gray-100">
              <AvatarImage
                src={getImageUrl(post.User?.Profile?.avatarUrl)}
                alt={post.User?.username}
              />
              <AvatarFallback className="text-xs bg-orange-50 text-[var(--color-orange)]">
                {post.User ? getInitials(post.User.username) : '?'}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="text-xs font-bold text-[var(--color-navy)] truncate">
                {post.User?.username}
              </p>
              <p className="text-[11px] text-gray-400">
                @{post.User?.username}
                {post.createdAt ? ` · ${timeAgo(post.createdAt)}` : ''}
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-1.5">
            {post.Category && (
              <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[var(--color-blue)]/10 text-[var(--color-blue)]">
                {post.Category.name}
              </span>
            )}
            {!isOwner && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() =>
                  setReportTarget({ type: 'post', id: post.id, label: 'Postingan' })
                }
                className="h-8 w-8 p-0 text-gray-400 hover:text-red-500 hover:bg-red-50"
                title="Laporkan post"
              >
                <Flag className="h-3.5 w-3.5" />
              </Button>
            )}
            {isOwner && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => router.push(`/posts/${post.id}/edit`)}
                className="h-8 w-8 p-0 text-gray-500 hover:text-[var(--color-navy)]"
                title="Edit post"
              >
                <Pencil className="h-3.5 w-3.5" />
              </Button>
            )}
            {(isOwner || isAdmin) && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleDelete}
                disabled={deletePost.isPending}
                className="h-8 w-8 p-0 text-red-500 hover:text-red-600 hover:bg-red-50"
                title="Hapus post"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        </div>

        <PostMediaCarousel
          post={post}
          containerClassName="bg-black"
          imageClassName="w-full max-h-[540px] object-contain"
        />

        <div className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3.5">
              <LikeButton postId={post.id} initialLiked={isLiked} />
              <button
                type="button"
                onClick={handleCopyLink}
                className="text-[var(--color-navy)] hover:opacity-70 transition-opacity cursor-pointer"
                aria-label="Copy post link"
                title="Copy link"
              >
                <Link2 className="h-5 w-5" />
              </button>
              <BookmarkButton postId={post.id} isBookmarked={post.isBookmarked} />
            </div>
            <span className="text-[11px] text-gray-400">
              {post.createdAt ? `${timeAgo(post.createdAt)} lalu` : ''}
            </span>
          </div>

          <p className="text-xs font-bold text-[var(--color-navy)]">
            {post.likesCount ?? post.likedBy?.length ?? 0} suka
          </p>

          {post.caption && (
            <p className="text-xs text-[var(--color-navy)] leading-relaxed">
              <span className="font-bold mr-1.5">{post.User?.username}</span>
              <CaptionWithHashtags text={post.caption} />
            </p>
          )}

          <div className="border-t border-gray-100 pt-3">
            <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1">
              Komentar ({post.Comments?.length ?? 0})
            </p>
            <CommentThreadList
              comments={post.Comments || []}
              onDelete={(commentId) => deleteComment.mutate(commentId)}
              onReply={(comment) =>
                setReplyTarget({
                  id: comment.id,
                  username: comment.User?.username || 'user',
                })
              }
              onReport={(comment) =>
                setReportTarget({
                  type: 'comment',
                  id: comment.id,
                  label: `Komentar @${comment.User?.username || 'user'}`,
                })
              }
            />
          </div>
        </div>

        <div className="border-t border-gray-100 p-3 bg-gray-50/40">
          <CommentForm
            onSubmit={(payload) => createComment.mutate(payload)}
            isSubmitting={createComment.isPending}
            replyTarget={replyTarget}
            onCancelReply={() => setReplyTarget(null)}
          />
        </div>
      </article>

      <ReportDialog
        open={Boolean(reportTarget)}
        onOpenChange={(open) => {
          if (!open) setReportTarget(null);
        }}
        targetType={reportTarget?.type}
        targetId={reportTarget?.id}
        targetLabel={reportTarget?.label}
      />
    </div>
  );
}
