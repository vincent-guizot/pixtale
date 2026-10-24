'use client';

import { useState } from 'react';
import { Settings } from 'lucide-react';
import { useMyProfile } from '@/hooks/useProfile';
import { useUserProfile } from '@/hooks/useUserProfile';
import { usePosts } from '@/hooks/usePosts';
import { useAuthStore } from '@/stores/authStore';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { EditProfileDialog } from '@/components/profile/EditProfileDialog';
import { FollowListModal } from '@/components/profile/FollowListModal';
import { PostGridItem } from '@/components/posts/PostGridItem';
import { getInitials, getImageUrl } from '@/lib/utils';

export default function ProfilePage() {
  const { data: profile, isLoading: profileLoading } = useMyProfile();
  const user = useAuthStore((state) => state.user);
  const { data: userProfile } = useUserProfile(user?.username);

  const [modalType, setModalType] = useState(null);

  const { data: myPosts = [], isLoading: postsLoading } = usePosts(
    user ? { userId: user.id } : undefined,
    { enabled: Boolean(user?.id) }
  );

  if (profileLoading || !profile) {
    return (
      <div className="w-full space-y-4 pt-2">
        <div className="flex items-center gap-4 px-2">
          <Skeleton className="h-20 w-20 rounded-full shrink-0" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-4 w-48" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Mobile Profile Header */}
      <div className="flex items-center gap-4 px-1 pt-1">
        <div className="rounded-full p-0.5 bg-gradient-to-tr from-[var(--color-orange)] to-pink-500 shrink-0">
          <Avatar className="h-20 w-20 border-2 border-white">
            <AvatarImage
              src={profile.avatarUrl ? getImageUrl(profile.avatarUrl) : undefined}
              alt={profile.User?.username}
            />
            <AvatarFallback className="text-xl font-bold bg-orange-50 text-[var(--color-orange)]">
              {profile.User ? getInitials(profile.User.username) : '?'}
            </AvatarFallback>
          </Avatar>
        </div>

        {/* Stats Row */}
        <div className="flex-1 flex items-center justify-around text-center">
          <div>
            <p className="font-bold text-[var(--color-navy)] text-base">{myPosts.length}</p>
            <p className="text-[11px] text-gray-400">Posts</p>
          </div>
          <button
            type="button"
            onClick={() => setModalType('followers')}
            className="cursor-pointer hover:opacity-75 transition-opacity"
          >
            <p className="font-bold text-[var(--color-navy)] text-base">
              {userProfile?.followersCount || 0}
            </p>
            <p className="text-[11px] text-gray-400">Followers</p>
          </button>
          <button
            type="button"
            onClick={() => setModalType('following')}
            className="cursor-pointer hover:opacity-75 transition-opacity"
          >
            <p className="font-bold text-[var(--color-navy)] text-base">
              {userProfile?.followingCount || 0}
            </p>
            <p className="text-[11px] text-gray-400">Following</p>
          </button>
        </div>
      </div>

      {/* Bio Section */}
      <div className="mt-3 px-1 text-sm text-[var(--color-navy)]">
        <h1 className="font-bold text-base leading-tight">{profile.User?.username}</h1>
        {profile.fullName && (
          <p className="font-medium text-xs text-gray-600 mt-0.5">{profile.fullName}</p>
        )}
        {profile.bio && (
          <p className="text-xs text-gray-700 mt-1 whitespace-pre-line">{profile.bio}</p>
        )}
      </div>

      {/* Action Row */}
      <div className="mt-3.5 px-1 flex items-center gap-2">
        <div className="flex-1">
          <EditProfileDialog profile={profile} />
        </div>
        <button
          aria-label="Settings"
          className="rounded-xl border border-gray-200 p-2 text-gray-500 hover:bg-gray-50 transition-colors cursor-pointer"
        >
          <Settings className="h-4 w-4" />
        </button>
      </div>

      {/* Posts Section */}
      <div className="mt-5 border-t border-gray-100 pt-3">
        {postsLoading ? (
          <div className="grid grid-cols-3 gap-1">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="aspect-square w-full rounded-none" />
            ))}
          </div>
        ) : myPosts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 py-12 text-center text-xs text-gray-400">
            Kamu belum membuat postingan.
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-1">
            {myPosts.map((post) => (
              <PostGridItem key={post.id} post={post} />
            ))}
          </div>
        )}
      </div>

      {user && (
        <FollowListModal
          open={Boolean(modalType)}
          onOpenChange={(isOpen) => {
            if (!isOpen) {
              setModalType(null);
            }
          }}
          userId={user.id}
          type={modalType || 'followers'}
        />
      )}
    </div>
  );
}
