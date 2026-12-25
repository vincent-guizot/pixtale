'use client';

import Link from 'next/link';

const TOKEN_SPLIT_REGEX = /(#[a-zA-Z0-9_]+|@[a-zA-Z0-9_]{2,50})/g;
const HASHTAG_EXACT_REGEX = /^#([a-zA-Z0-9_]+)$/;
const MENTION_EXACT_REGEX = /^@([a-zA-Z0-9_]{2,50})$/;

export function extractHashtags(text) {
  if (!text) return [];
  const matches = String(text).match(/#([a-zA-Z0-9_]+)/g) || [];
  return Array.from(new Set(matches.map((t) => t.slice(1).toLowerCase())));
}

export function extractMentions(text) {
  if (!text) return [];
  const matches = String(text).match(/@([a-zA-Z0-9_]{2,50})/g) || [];
  return Array.from(new Set(matches.map((m) => m.slice(1).toLowerCase())));
}

export function CaptionWithHashtags({ text, onHashtagClick }) {
  if (!text) return null;

  const parts = String(text).split(TOKEN_SPLIT_REGEX);

  return (
    <>
      {parts.map((part, idx) => {
        const tagMatch = part.match(HASHTAG_EXACT_REGEX);
        if (tagMatch) {
          const tag = tagMatch[1];
          return (
            <Link
              key={idx}
              href={`/explore?tag=${encodeURIComponent(tag)}`}
              onClick={(e) => {
                e.stopPropagation();
                if (onHashtagClick) onHashtagClick(tag);
              }}
              className="font-semibold text-[var(--color-orange)] hover:underline"
            >
              {part}
            </Link>
          );
        }

        const mentionMatch = part.match(MENTION_EXACT_REGEX);
        if (mentionMatch) {
          const username = mentionMatch[1];
          return (
            <Link
              key={idx}
              href={`/users/${encodeURIComponent(username)}`}
              onClick={(e) => {
                e.stopPropagation();
                if (onHashtagClick) onHashtagClick(username);
              }}
              className="font-semibold text-[var(--color-blue)] hover:underline"
            >
              {part}
            </Link>
          );
        }

        return <span key={idx}>{part}</span>;
      })}
    </>
  );
}
