'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Flag, UserCheck, UserPlus } from 'lucide-react';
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
import { ReportDialog } from '@/components/reports/ReportDialog';
import { getInitials, getImageUrl } from '@/lib/utils';

export default function UserProfilePage() {
  const params = useParams();
  const username = params?.username;
  const currentUser = useAuthStore((state) => state.user);
  const toggleFollowMutation = useToggleFollow();

  const [modalType, setModalType] = useState(null);
  const [reportOpen, setReportOpen] = useState(false);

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
      <div className="w-full space-y-4">
        <div className="flex items-center gap-4">
          <Skeleton className="h-18 w-18 rounded-full shrink-0" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-4 w-48" />
          </div>
        </div>
        <Skeleton className="h-8 w-full rounded-xl" />
      </div>
    );
  }

  if (isError || !userProfile) {
    return (
      <div className="w-full text-center py-12 px-4 space-y-4">
        <p className="text-base font-bold text-[var(--color-navy)]">Pengguna tidak ditemukan</p>
        <p className="text-xs text-gray-500">
          Akun dengan username &quot;@{username}&quot; mungkin telah dihapus atau belum pernah dibuat.
        </p>
        <Button asChild variant="outline" size="sm">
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
      {/* Mobile Profile Header */}
      <div className="mb-4">
        <div className="flex items-center gap-4">
          <div className="rounded-full p-0.5 bg-gradient-to-tr from-[var(--color-orange)] to-pink-500 shrink-0">
            <Avatar className="h-18 w-18 border-2 border-white">
              <AvatarImage
                src={profileData.avatarUrl ? getImageUrl(profileData.avatarUrl) : undefined}
                alt={userProfile.username}
              />
              <AvatarFallback className="text-xl bg-orange-50 text-[var(--color-orange)] font-bold">
                {getInitials(userProfile.username)}
              </AvatarFallback>
            </Avatar>
          </div>

          <div className="flex-1 flex justify-around text-center">
            <div>
              <p className="text-base font-bold text-[var(--color-navy)]">{userPosts.length}</p>
              <p className="text-[11px] text-gray-400">Posts</p>
            </div>

            <button
              type="button"
              onClick={() => setModalType('followers')}
              className="cursor-pointer hover:opacity-80 transition-opacity"
            >
              <p className="text-base font-bold text-[var(--color-navy)]">
                {userProfile?.followersCount || 0}
              </p>
              <p className="text-[11px] text-gray-400">Followers</p>
            </button>

            <button
              type="button"
              onClick={() => setModalType('following')}
              className="cursor-pointer hover:opacity-80 transition-opacity"
            >
              <p className="text-base font-bold text-[var(--color-navy)]">
                {userProfile?.followingCount || 0}
              </p>
              <p className="text-[11px] text-gray-400">Following</p>
            </button>
          </div>
        </div>

        <div className="mt-3 space-y-0.5">
          <h1 className="text-sm font-bold text-[var(--color-navy)]">@{userProfile.username}</h1>
          {profileData.fullName && (
            <p className="text-xs font-medium text-gray-800">{profileData.fullName}</p>
          )}
          {profileData.bio && (
            <p className="text-xs text-gray-500 whitespace-pre-line leading-relaxed pt-0.5">
              {profileData.bio}
            </p>
          )}
        </div>

        <div className="mt-3 flex items-center gap-2">
          {isOwnProfile ? (
            <div className="flex-1">
              <EditProfileDialog profile={profileData} />
            </div>
          ) : (
            <>
              <Button
                onClick={handleToggleFollow}
                disabled={toggleFollowMutation.isPending}
                size="sm"
                variant={isFollowing ? 'outline' : 'default'}
                className="flex-1 text-xs h-9 font-semibold transition-colors"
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
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setReportOpen(true)}
                className="h-9 px-3 text-gray-500 hover:text-red-600 hover:border-red-200 hover:bg-red-50"
                title="Laporkan akun ini"
                aria-label="Laporkan akun"
              >
                <Flag className="h-3.5 w-3.5" />
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Posts Section */}
      <div className="border-t border-gray-100 pt-3">
        <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2">
          Postingan
        </p>

        {isPostsLoading ? (
          <div className="grid grid-cols-3 gap-1">
            {[1, 2, 3, 4, 5, 6].map((itemNumber) => (
              <Skeleton key={itemNumber} className="aspect-square w-full rounded-md" />
            ))}
          </div>
        ) : userPosts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-200 py-12 px-4 text-center text-xs text-gray-400">
            Pengguna ini belum membagikan postingan apa pun.
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-1">
            {userPosts.map((post) => (
              <PostGridItem key={post.id} post={post} />
            ))}
          </div>
        )}
      </div>

      <FollowListModal
        open={Boolean(modalType)}
        onOpenChange={(isOpen) => {
          if (!isOpen) {
            setModalType(null);
          }
        }}
        userId={userProfile.id}
        type={modalType || 'followers'}
      />

      {!isOwnProfile && (
        <ReportDialog
          open={reportOpen}
          onOpenChange={setReportOpen}
          targetType="user"
          targetId={userProfile.id}
          targetLabel={`Akun @${userProfile.username}`}
        />
      )}
    </div>
  );
}
