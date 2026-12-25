'use client';

import { Flag, Reply, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { CaptionWithHashtags } from '@/components/posts/CaptionWithHashtags';
import { useAuthStore } from '@/stores/authStore';
import { usePostModalStore } from '@/stores/postModalStore';
import { getImageUrl, getInitials, timeAgo } from '@/lib/utils';

export function CommentItem({ comment, onDelete, onReply, onReport, isReply = false }) {
  const user = useAuthStore((s) => s.user);
  const closePost = usePostModalStore((s) => s.closePost);
  const isOwner = user?.id === comment.userId;
  const isAdmin = user?.role === 'admin';
  const username = comment.User?.username;

  return (
    <div className={`flex items-start gap-2.5 ${isReply ? 'py-1.5' : 'py-2'} group`}>
      <Link
        href={username ? `/users/${username}` : '#'}
        onClick={() => {
          if (username) closePost();
        }}
        className="hover:opacity-85 transition-opacity shrink-0"
      >
        <Avatar className={isReply ? 'h-6 w-6' : 'h-7 w-7'}>
          <AvatarImage src={getImageUrl(comment.User?.Profile?.avatarUrl)} alt={username} />
          <AvatarFallback className="text-[10px] bg-orange-50 text-[var(--color-orange)]">
            {username ? getInitials(username) : '?'}
          </AvatarFallback>
        </Avatar>
      </Link>

      <div className="flex-1 min-w-0">
        <p className="text-xs text-[var(--color-navy)] leading-relaxed break-words">
          <Link
            href={username ? `/users/${username}` : '#'}
            onClick={() => {
              if (username) closePost();
            }}
            className="font-bold mr-1.5 hover:underline"
          >
            {username}
          </Link>
          <CaptionWithHashtags text={comment.message} onHashtagClick={closePost} />
        </p>

        <div className="mt-1 flex items-center gap-3 text-[10px] text-gray-400">
          <span>{timeAgo(comment.createdAt)} lalu</span>

          {onReply && (
            <button
              type="button"
              onClick={() => onReply(comment)}
              className="inline-flex items-center gap-0.5 font-semibold text-gray-500 hover:text-[var(--color-orange)] cursor-pointer"
            >
              <Reply className="h-3 w-3" />
              <span>Balas</span>
            </button>
          )}

          {!isOwner && onReport && (
            <button
              type="button"
              onClick={() => onReport(comment)}
              className="inline-flex items-center gap-0.5 text-gray-400 hover:text-red-500 cursor-pointer"
              title="Laporkan komentar"
            >
              <Flag className="h-2.5 w-2.5" />
              <span>Laporkan</span>
            </button>
          )}
        </div>
      </div>

      {(isOwner || isAdmin) && (
        <button
          type="button"
          onClick={() => onDelete(comment.id)}
          className="opacity-70 sm:opacity-0 sm:group-hover:opacity-100 text-gray-400 hover:text-red-500 cursor-pointer transition-opacity p-1"
          aria-label="Delete comment"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
