'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { UserCheck, UserPlus, ArrowLeft } from 'lucide-react';
import { useUserProfile } from '@/hooks/useUserProfile';
import { usePosts } from '@/hooks/usePosts';
import { useToggleFollow } from '@/hooks/useFollow';
import { useAuthStore } from '@/stores/authStore';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { EditProfileDialog } from '@/components/profile/EditProfileDialog';
import { FollowListModal } from '@/components/profile/FollowListModal';
import { PostGridItem } from '@/components/posts/PostGridItem';
import { getInitials, getImageUrl } from '@/lib/utils';

export default function UserProfilePage() {
  const params = useParams();
  const username = params?.username;
  const currentUser = useAuthStore((state) => state.user);
  const toggleFollowMutation = useToggleFollow();

  const [modalType, setModalType] = useState(null);

  const { data: userProfile, isLoading: isProfileLoading, isError } = useUserProfile(username);

  const userId = userProfile ? userProfile.id : undefined;
  const { data: userPosts = [], isLoading: isPostsLoading } = usePosts(
    userId ? { userId: userId } : undefined,
    { enabled: Boolean(userId) }
  );

  const isOwnProfile = Boolean(
    currentUser && userProfile && currentUser.id === userProfile.id
  );

  const isFollowing = userProfile ? Boolean(userProfile.isFollowing) : false;

  const handleToggleFollow = () => {
    if (userProfile) {
      toggleFollowMutation.mutate(userProfile.id);
    }
  };

  if (isProfileLoading) {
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

  if (isError || !userProfile) {
    return (
      <div className="w-full text-center py-16 space-y-4 px-4">
        <p className="text-lg font-bold text-[var(--color-navy)]">Pengguna tidak ditemukan</p>
        <p className="text-xs text-gray-500">
          Akun dengan username "@{username}" mungkin telah dihapus atau belum pernah dibuat.
        </p>
        <Button asChild variant="outline" size="sm" className="rounded-xl">
          <Link href="/">
            <ArrowLeft className="h-4 w-4 mr-2" /> Kembali ke Home
          </Link>
        </Button>
      </div>
    );
  }

  const profileData = userProfile.Profile || {};

  return (
    <div className="w-full">
      {/* Back button & title bar */}
      <div className="flex items-center gap-2 mb-3 px-1">
        <Button asChild variant="ghost" size="sm" className="h-8 w-8 p-0 rounded-full">
          <Link href="/">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <span className="font-bold text-sm text-[var(--color-navy)] truncate">
          @{userProfile.username}
        </span>
      </div>

      {/* Mobile Profile Header */}
      <div className="flex items-center gap-4 px-1">
        <div className="rounded-full p-0.5 bg-gradient-to-tr from-[var(--color-orange)] to-pink-500 shrink-0">
          <Avatar className="h-20 w-20 border-2 border-white">
            <AvatarImage
              src={profileData.avatarUrl ? getImageUrl(profileData.avatarUrl) : undefined}
              alt={userProfile.username}
            />
            <AvatarFallback className="text-xl font-bold bg-orange-50 text-[var(--color-orange)]">
              {getInitials(userProfile.username)}
            </AvatarFallback>
          </Avatar>
        </div>

        {/* Stats Row */}
        <div className="flex-1 flex items-center justify-around text-center">
          <div>
            <p className="font-bold text-[var(--color-navy)] text-base">{userPosts.length}</p>
            <p className="text-[11px] text-gray-400">Posts</p>
          </div>
          <button
            type="button"
            onClick={() => setModalType('followers')}
            className="cursor-pointer hover:opacity-75 transition-opacity"
          >
            <p className="font-bold text-[var(--color-navy)] text-base">
              {userProfile.followersCount || 0}
            </p>
            <p className="text-[11px] text-gray-400">Followers</p>
          </button>
          <button
            type="button"
            onClick={() => setModalType('following')}
            className="cursor-pointer hover:opacity-75 transition-opacity"
          >
            <p className="font-bold text-[var(--color-navy)] text-base">
              {userProfile.followingCount || 0}
            </p>
            <p className="text-[11px] text-gray-400">Following</p>
          </button>
        </div>
      </div>

      {/* Bio Section */}
      <div className="mt-3 px-1 text-sm text-[var(--color-navy)]">
        <h1 className="font-bold text-base leading-tight">@{userProfile.username}</h1>
        {profileData.fullName && (
          <p className="font-medium text-xs text-gray-600 mt-0.5">{profileData.fullName}</p>
        )}
        {profileData.bio && (
          <p className="text-xs text-gray-700 mt-1 whitespace-pre-line">{profileData.bio}</p>
        )}
      </div>

      {/* Action Row */}
      <div className="mt-3.5 px-1">
        {isOwnProfile ? (
          <EditProfileDialog profile={profileData} />
        ) : (
          <Button
            onClick={handleToggleFollow}
            disabled={toggleFollowMutation.isPending}
            variant={isFollowing ? 'secondary' : 'default'}
            className="w-full h-9 rounded-xl text-xs font-semibold"
          >
            {isFollowing ? (
              <>
                <UserCheck className="h-3.5 w-3.5 mr-1.5" /> Following
              </>
            ) : (
              <>
                <UserPlus className="h-3.5 w-3.5 mr-1.5" /> Follow
              </>
            )}
          </Button>
        )}
      </div>

      {/* Posts Section */}
      <div className="mt-5 border-t border-gray-100 pt-3">
        {isPostsLoading ? (
          <div className="grid grid-cols-3 gap-1">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="aspect-square w-full rounded-none" />
            ))}
          </div>
        ) : userPosts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 py-12 text-center text-xs text-gray-400">
            Belum ada postingan dari pengguna ini.
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-1">
            {userPosts.map((post) => (
              <PostGridItem key={post.id} post={post} />
            ))}
          </div>
        )}
      </div>

      {userId && (
        <FollowListModal
          open={Boolean(modalType)}
          onOpenChange={(isOpen) => {
            if (!isOpen) {
              setModalType(null);
            }
          }}
          userId={userId}
          type={modalType || 'followers'}
        />
      )}
    </div>
  );
}
