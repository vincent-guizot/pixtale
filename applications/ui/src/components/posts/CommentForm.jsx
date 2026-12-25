'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Send, X } from 'lucide-react';
import { createCommentSchema } from '@/schemas/comment.schema';
import { Button } from '@/components/ui/button';

export function CommentForm({ onSubmit, isSubmitting, replyTarget = null, onCancelReply }) {
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    setFocus,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(createCommentSchema),
    defaultValues: { message: '' },
  });

  useEffect(() => {
    if (replyTarget?.username) {
      setValue('message', `@${replyTarget.username} `);
      setFocus('message');
    }
  }, [replyTarget, setValue, setFocus]);

  const submit = handleSubmit((values) => {
    if (replyTarget?.id) {
      onSubmit({ message: values.message, parentId: replyTarget.id });
    } else {
      onSubmit(values.message);
    }
    reset({ message: '' });
    if (onCancelReply) onCancelReply();
  });

  return (
    <div className="space-y-1.5">
      {replyTarget && (
        <div className="flex items-center justify-between rounded-lg bg-orange-50/70 px-2.5 py-1 text-[11px] text-[var(--color-navy)]">
          <span>
            Membalas <strong>@{replyTarget.username}</strong>
          </span>
          <button
            type="button"
            onClick={() => {
              reset({ message: '' });
              if (onCancelReply) onCancelReply();
            }}
            className="text-gray-400 hover:text-gray-700 cursor-pointer"
            aria-label="Batal balas"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <form onSubmit={submit} className="flex items-start gap-2 pt-1">
        <div className="flex-1">
          <input
            {...register('message')}
            placeholder={
              replyTarget
                ? `Tulis balasan untuk @${replyTarget.username}...`
                : 'Tulis komentar atau @mention...'
            }
            className="w-full border-0 bg-transparent text-xs text-[var(--color-navy)] placeholder:text-gray-400 focus:outline-none py-1"
          />
          {errors.message && <p className="mt-1 text-[11px] text-red-500">{errors.message.message}</p>}
        </div>
        <Button type="submit" variant="link" size="sm" disabled={isSubmitting} className="shrink-0 h-7 px-2">
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </div>
  );
}
