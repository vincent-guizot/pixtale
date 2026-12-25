'use client';

import { useState } from 'react';
import { ExternalLink, Flag, Link2 } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Link from 'next/link';
import { usePostModalStore } from '@/stores/postModalStore';
import { usePost } from '@/hooks/usePosts';
import { useCreateComment, useDeleteComment } from '@/hooks/useComments';
import { useAuthStore } from '@/stores/authStore';
import { LikeButton } from './LikeButton';
import { BookmarkButton } from './BookmarkButton';
import { CommentThreadList } from './CommentThreadList';
import { CommentForm } from './CommentForm';
import { CaptionWithHashtags } from './CaptionWithHashtags';
import { PostMediaCarousel } from './PostMediaCarousel';
import { ReportDialog } from '@/components/reports/ReportDialog';
import { getInitials, timeAgo, getImageUrl } from '@/lib/utils';

export function PostDetailModal() {
  const openPostId = usePostModalStore((s) => s.openPostId);
  const closePost = usePostModalStore((s) => s.closePost);
  const user = useAuthStore((s) => s.user);

  const [replyTarget, setReplyTarget] = useState(null);
  const [reportTarget, setReportTarget] = useState(null);

  const { data: post, isLoading } = usePost(openPostId ?? undefined);
  const createComment = useCreateComment(openPostId ?? 0);
  const deleteComment = useDeleteComment(openPostId ?? 0);

  const isOpen = openPostId !== null;
  const isOwner = user?.id === post?.userId;
  const isLiked = Boolean(
    post?.isLiked || (post?.likedBy && user && post.likedBy.some((u) => u.id === user.id))
  );

  const handleClose = () => {
    setReplyTarget(null);
    closePost();
  };

  const handleCopyLink = () => {
    if (!post) return;
    if (typeof window !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(`${window.location.origin}/posts/${post.id}`);
      toast.success('Link permalink post disalin ke clipboard');
    }
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
        <DialogContent className="w-[calc(100vw-2rem)] max-w-[420px] p-0 overflow-hidden rounded-2xl max-h-[88vh] border border-gray-100 shadow-2xl">
          {isLoading || !post ? (
            <div className="p-4 space-y-3">
              <Skeleton className="h-6 w-32" />
              <Skeleton className="aspect-square w-full rounded-xl" />
            </div>
          ) : (
            <div className="flex flex-col max-h-[88vh]">
              {/* Header info */}
              <div className="flex items-center justify-between px-4 py-3 pr-10 border-b border-gray-100">
                <Link
                  href={`/users/${post.User?.username}`}
                  onClick={handleClose}
                  className="flex items-center gap-2.5 hover:opacity-85 transition-opacity min-w-0"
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
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[var(--color-navy)] truncate">
                      {post.User?.username}
                    </p>
                    <p className="text-[10px] text-gray-400">{post.Category?.name}</p>
                  </div>
                </Link>

                <div className="flex items-center gap-1">
                  {!isOwner && (
                    <button
                      type="button"
                      onClick={() =>
                        setReportTarget({ type: 'post', id: post.id, label: 'Postingan' })
                      }
                      className="p-1.5 rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-500 cursor-pointer"
                      title="Laporkan post"
                    >
                      <Flag className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <Link
                    href={`/posts/${post.id}`}
                    onClick={handleClose}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-gray-500 hover:bg-gray-100 hover:text-[var(--color-navy)]"
                    title="Buka halaman post"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>Halaman</span>
                  </Link>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto">
                <PostMediaCarousel
                  post={post}
                  containerClassName="bg-black max-h-[45vh]"
                  imageClassName="max-h-[45vh] w-full object-contain bg-black"
                />

                <div className="p-3.5 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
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
                    <span className="text-[11px] text-gray-400">{timeAgo(post.createdAt)} ago</span>
                  </div>

                  <p className="text-xs font-bold text-[var(--color-navy)]">
                    {post.likesCount ?? post.likedBy?.length ?? 0} suka
                  </p>

                  {post.caption && (
                    <p className="text-xs text-[var(--color-navy)] leading-relaxed">
                      <span className="font-bold mr-1.5">{post.User?.username}</span>
                      <CaptionWithHashtags text={post.caption} onHashtagClick={handleClose} />
                    </p>
                  )}

                  <div className="border-t border-gray-100 pt-2.5">
                    <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                      Komentar ({post.Comments?.length ?? 0})
                    </p>
                    <CommentThreadList
                      comments={post.Comments || []}
                      onDelete={(id) => deleteComment.mutate(id)}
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
              </div>

              <div className="border-t border-gray-100 p-2.5 bg-white">
                <CommentForm
                  onSubmit={(payload) => createComment.mutate(payload)}
                  isSubmitting={createComment.isPending}
                  replyTarget={replyTarget}
                  onCancelReply={() => setReplyTarget(null)}
                />
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <ReportDialog
        open={Boolean(reportTarget)}
        onOpenChange={(open) => {
          if (!open) setReportTarget(null);
        }}
        targetType={reportTarget?.type}
        targetId={reportTarget?.id}
        targetLabel={reportTarget?.label}
      />
    </>
  );
}
