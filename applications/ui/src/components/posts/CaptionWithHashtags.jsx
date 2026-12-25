'use client';

import Link from 'next/link';

const HASHTAG_SPLIT_REGEX = /(#[a-zA-Z0-9_]+)/g;
const HASHTAG_EXACT_REGEX = /^#([a-zA-Z0-9_]+)$/;

export function extractHashtags(text) {
  if (!text) return [];
  const matches = String(text).match(/#([a-zA-Z0-9_]+)/g) || [];
  return Array.from(new Set(matches.map((t) => t.slice(1).toLowerCase())));
}

export function CaptionWithHashtags({ text, onHashtagClick }) {
  if (!text) return null;

  const parts = String(text).split(HASHTAG_SPLIT_REGEX);

  return (
    <>
      {parts.map((part, idx) => {
        const match = part.match(HASHTAG_EXACT_REGEX);
        if (!match) {
          return <span key={idx}>{part}</span>;
        }
        const tag = match[1];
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
      })}
    </>
  );
}
