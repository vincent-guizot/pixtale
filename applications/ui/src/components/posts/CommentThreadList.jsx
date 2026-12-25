'use client';

import { CommentItem } from './CommentItem';

export function groupCommentsOneLevel(comments = []) {
  const parents = [];
  const repliesByParent = new Map();

  for (const comment of comments) {
    if (comment.parentId) {
      const list = repliesByParent.get(comment.parentId) || [];
      list.push(comment);
      repliesByParent.set(comment.parentId, list);
    } else {
      parents.push(comment);
    }
  }

  return parents.map((parent) => ({
    ...parent,
    replies: repliesByParent.get(parent.id) || [],
  }));
}

export function CommentThreadList({ comments = [], onDelete, onReply, onReport }) {
  const threaded = groupCommentsOneLevel(comments);

  if (threaded.length === 0) {
    return (
      <p className="text-xs text-gray-400 py-4 text-center">
        Belum ada komentar. Jadilah yang pertama berkomentar!
      </p>
    );
  }

  return (
    <div className="space-y-1">
      {threaded.map((parent) => (
        <div key={parent.id}>
          <CommentItem
            comment={parent}
            onDelete={onDelete}
            onReply={onReply}
            onReport={onReport}
          />
          {parent.replies.length > 0 && (
            <div className="ml-8 pl-3 border-l-2 border-gray-100 space-y-0.5">
              {parent.replies.map((reply) => (
                <CommentItem
                  key={reply.id}
                  comment={reply}
                  onDelete={onDelete}
                  onReply={onReply}
                  onReport={onReport}
                  isReply
                />
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
