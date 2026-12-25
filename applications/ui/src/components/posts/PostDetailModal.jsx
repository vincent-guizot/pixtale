'use client';

import { Link2, ExternalLink } from 'lucide-react';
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
import { CommentItem } from './CommentItem';
import { CommentForm } from './CommentForm';
import { CaptionWithHashtags } from './CaptionWithHashtags';
import { getInitials, timeAgo, getImageUrl } from '@/lib/utils';

export function PostDetailModal() {
  const openPostId = usePostModalStore((s) => s.openPostId);
  const closePost = usePostModalStore((s) => s.closePost);
  const user = useAuthStore((s) => s.user);

  const { data: post, isLoading } = usePost(openPostId ?? undefined);
  const createComment = useCreateComment(openPostId ?? 0);
  const deleteComment = useDeleteComment(openPostId ?? 0);

  const isOpen = openPostId !== null;
  const isLiked = Boolean(
    post?.isLiked || (post?.likedBy && user && post.likedBy.some((u) => u.id === user.id))
  );

  const handleCopyLink = () => {
    if (!post) return;
    if (typeof window !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(`${window.location.origin}/posts/${post.id}`);
      toast.success('Link permalink post disalin ke clipboard');
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && closePost()}>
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
                onClick={closePost}
                className="flex items-center gap-2.5 hover:opacity-85 transition-opacity min-w-0"
              >
                <Avatar className="h-8 w-8 ring-1 ring-gray-100">
                  <AvatarImage src={getImageUrl(post.User?.Profile?.avatarUrl)} alt={post.User?.username} />
                  <AvatarFallback className="text-xs bg-orange-50 text-[var(--color-orange)]">
                    {post.User ? getInitials(post.User.username) : '?'}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[var(--color-navy)] truncate">{post.User?.username}</p>
                  <p className="text-[10px] text-gray-400">{post.Category?.name}</p>
                </div>
              </Link>

              <Link
                href={`/posts/${post.id}`}
                onClick={closePost}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-gray-500 hover:bg-gray-100 hover:text-[var(--color-navy)]"
                title="Buka halaman post"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Halaman</span>
              </Link>
            </div>

            <div className="flex-1 overflow-y-auto">
              <div className="bg-black/5 flex items-center justify-center max-h-[45vh]">
                <img
                  src={getImageUrl(post.imageUrl)}
                  alt={post.caption}
                  className="max-h-[45vh] w-full object-contain bg-black"
                />
              </div>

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
                    <CaptionWithHashtags text={post.caption} onHashtagClick={closePost} />
                  </p>
                )}

                <div className="border-t border-gray-100 pt-2.5">
                  <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">Komentar</p>
                  <div className="space-y-1">
                    {post.Comments && post.Comments.length > 0 ? (
                      post.Comments.map((comment) => (
                        <CommentItem
                          key={comment.id}
                          comment={comment}
                          onDelete={(id) => deleteComment.mutate(id)}
                        />
                      ))
                    ) : (
                      <p className="text-xs text-gray-400 py-3 text-center">Belum ada komentar.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-gray-100 p-2.5 bg-white">
              <CommentForm onSubmit={(msg) => createComment.mutate(msg)} />
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
