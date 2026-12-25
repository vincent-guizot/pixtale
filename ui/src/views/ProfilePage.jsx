'use client';

import { useState } from 'react';
import { Bookmark, Grid3x3 } from 'lucide-react';
import { useMyProfile } from '@/hooks/useProfile';
import { useUserProfile } from '@/hooks/useUserProfile';
import { usePosts } from '@/hooks/usePosts';
import { useMyBookmarks } from '@/hooks/useBookmarks';
import { useAuthStore } from '@/stores/authStore';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { EditProfileDialog } from '@/components/profile/EditProfileDialog';
import { FollowListModal } from '@/components/profile/FollowListModal';
import { PostGridItem } from '@/components/posts/PostGridItem';
import { getInitials, getImageUrl } from '@/lib/utils';

export default function ProfilePage() {
  const { data: profile, isLoading: profileLoading } = useMyProfile();
  const user = useAuthStore((state) => state.user);
  const { data: userProfile } = useUserProfile(user?.username);

  const [modalType, setModalType] = useState(null);
  const [activeTab, setActiveTab] = useState('posts');

  const { data: myPosts = [], isLoading: postsLoading } = usePosts(
    user ? { userId: user.id } : undefined,
    { enabled: Boolean(user?.id) }
  );

  // Data "Tersimpan" baru diambil saat tab-nya pertama kali dibuka
  const {
    data: savedPosts = [],
    isLoading: savedLoading,
    isError: savedError,
    refetch: refetchSaved,
  } = useMyBookmarks({ enabled: activeTab === 'saved' });

  if (profileLoading || !profile) {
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

  return (
    <div className="w-full">
      {/* Mobile Profile Header */}
      <div className="mb-4">
        <div className="flex items-center gap-4">
          {/* Avatar with gradient border */}
          <div className="rounded-full p-0.5 bg-gradient-to-tr from-[var(--color-orange)] to-pink-500 shrink-0">
            <Avatar className="h-18 w-18 border-2 border-white">
              <AvatarImage
                src={profile.avatarUrl ? getImageUrl(profile.avatarUrl) : undefined}
                alt={profile.User?.username}
              />
              <AvatarFallback className="text-xl bg-orange-50 text-[var(--color-orange)] font-bold">
                {profile.User ? getInitials(profile.User.username) : '?'}
              </AvatarFallback>
            </Avatar>
          </div>

          {/* Stats: Posts | Followers | Following */}
          <div className="flex-1 flex justify-around text-center">
            <div>
              <p className="text-base font-bold text-[var(--color-navy)]">{myPosts.length}</p>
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

        {/* Username, Full Name, and Bio */}
        <div className="mt-3 space-y-0.5">
          <h1 className="text-sm font-bold text-[var(--color-navy)]">{profile.User?.username}</h1>
          {profile.fullName && <p className="text-xs font-medium text-gray-800">{profile.fullName}</p>}
          {profile.bio && (
            <p className="text-xs text-gray-500 whitespace-pre-line leading-relaxed pt-0.5">
              {profile.bio}
            </p>
          )}
        </div>

        {/* Actions Button */}
        <div className="mt-3">
          <EditProfileDialog profile={profile} />
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-4 border-t border-gray-100 pt-2">
        <TabsList className="justify-center gap-0">
          <TabsTrigger value="posts" className="flex flex-1 items-center justify-center gap-1.5 rounded-t-md pt-1 outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-orange)]/30">
            <Grid3x3 className="h-4 w-4" aria-hidden="true" />
            Postingan
          </TabsTrigger>
          <TabsTrigger value="saved" className="flex flex-1 items-center justify-center gap-1.5 rounded-t-md pt-1 outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-orange)]/30">
            <Bookmark className="h-4 w-4" aria-hidden="true" />
            Tersimpan
          </TabsTrigger>
        </TabsList>

        <TabsContent value="posts">
          {postsLoading ? (
            <div className="grid grid-cols-3 gap-1">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="aspect-square w-full rounded-md" />
              ))}
            </div>
          ) : myPosts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-200 py-12 px-4 text-center text-xs text-gray-400">
              Kamu belum membuat postingan.
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-1">
              {myPosts.map((post) => (
                <PostGridItem key={post.id} post={post} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="saved">
          {savedLoading ? (
            <div className="grid grid-cols-3 gap-1" aria-label="Memuat postingan tersimpan">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="aspect-square w-full rounded-md" />
              ))}
            </div>
          ) : savedError ? (
            <div className="rounded-2xl border border-dashed border-gray-200 px-4 py-12 text-center">
              <p className="text-xs text-gray-500">Gagal memuat postingan tersimpan.</p>
              <button
                type="button"
                onClick={() => refetchSaved()}
                className="mt-3 text-xs font-semibold text-[var(--color-orange)] hover:underline cursor-pointer"
              >
                Coba lagi
              </button>
            </div>
          ) : savedPosts.length === 0 ? (
            <div className="flex flex-col items-center rounded-2xl border border-dashed border-gray-200 px-4 py-12 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border-2 border-[var(--color-navy)]/20">
                <Bookmark className="h-5 w-5 text-[var(--color-navy)]/60" aria-hidden="true" />
              </div>
              <p className="text-xs font-semibold text-[var(--color-navy)]">
                Belum ada postingan yang disimpan
              </p>
              <p className="mt-1 max-w-xs text-[11px] text-gray-400">
                Ketuk ikon bookmark pada postingan mana pun untuk menyimpannya di sini. Hanya kamu
                yang bisa melihat postingan tersimpan.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-1">
              {savedPosts.map((post) => (
                <PostGridItem key={post.id} post={post} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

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
