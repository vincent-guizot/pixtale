import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { CaptionWithHashtags, extractHashtags } from '@/components/posts/CaptionWithHashtags';
import { setBookmarkFlag } from '@/hooks/useBookmarks';
import { changePasswordSchema } from '@/schemas/profile.schema';
import { AdminRoute, GuestRoute } from '@/components/layout/ProtectedRoute';
import LoginPage from '@/views/LoginPage';
import { useAuthStore } from '@/stores/authStore';

const replaceMock = vi.fn();
const pushMock = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    replace: replaceMock,
    push: pushMock,
    back: vi.fn(),
  }),
  usePathname: () => '/login',
  useSearchParams: () => new URLSearchParams(),
}));

function renderWithQuery(ui) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>);
}

describe('PixTale MVP v1.0 & Admin CMS Frontend Tests', () => {
  beforeEach(() => {
    replaceMock.mockReset();
    pushMock.mockReset();
    useAuthStore.setState({ token: null, user: null, isAuthenticated: false });
  });

  describe('Hashtag Extraction & Clickable Links', () => {
    it('extracts unique lowercase hashtags from caption text', () => {
      expect(extractHashtags('Golden hour #Sunset di pantai #Bali #sunset!')).toEqual([
        'sunset',
        'bali',
      ]);
      expect(extractHashtags('')).toEqual([]);
    });

    it('renders clickable links pointing to /explore?tag=...', () => {
      render(<CaptionWithHashtags text="Sore cerah #streetphoto dan #jakarta" />);
      const link1 = screen.getByRole('link', { name: '#streetphoto' });
      const link2 = screen.getByRole('link', { name: '#jakarta' });
      expect(link1).toHaveAttribute('href', '/explore?tag=streetphoto');
      expect(link2).toHaveAttribute('href', '/explore?tag=jakarta');
    });
  });

  describe('Infinite Query Bookmark Optimistic Patch', () => {
    it('updates isBookmarked inside useInfiniteQuery pages structure', () => {
      const infiniteCache = {
        pageParams: [1, 2],
        pages: [
          {
            posts: [
              { id: 1, isBookmarked: false },
              { id: 2, isBookmarked: false },
            ],
          },
          {
            posts: [{ id: 3, isBookmarked: false }],
          },
        ],
      };

      const patched = setBookmarkFlag(infiniteCache, 3, true);
      expect(patched.pages[0].posts[0].isBookmarked).toBe(false);
      expect(patched.pages[1].posts[0].isBookmarked).toBe(true);
    });
  });

  describe('Change Password Validation Schema', () => {
    it('rejects short or mismatched passwords and accepts matching passwords >= 6 chars', () => {
      const shortRes = changePasswordSchema.safeParse({
        currentPassword: '123',
        newPassword: '12345',
        confirmPassword: '12345',
      });
      expect(shortRes.success).toBe(false);

      const mismatchRes = changePasswordSchema.safeParse({
        currentPassword: '123',
        newPassword: 'passwordBaru1',
        confirmPassword: 'passwordBaru2',
      });
      expect(mismatchRes.success).toBe(false);

      const validRes = changePasswordSchema.safeParse({
        currentPassword: '123',
        newPassword: 'passwordBaru1',
        confirmPassword: 'passwordBaru1',
      });
      expect(validRes.success).toBe(true);
    });
  });

  describe('LoginPage 1-Click Demo Accounts', () => {
    it('renders Demo Member and Demo Admin CMS quick-login buttons', () => {
      renderWithQuery(<LoginPage />);
      expect(screen.getByText('Demo Member')).toBeInTheDocument();
      expect(screen.getByText('dino@mail.com')).toBeInTheDocument();
      expect(screen.getByText('Demo Admin CMS')).toBeInTheDocument();
      expect(screen.getByText('tests@mail.com')).toBeInTheDocument();
    });
  });

  describe('Role-Aware Route Guards (GuestRoute & AdminRoute)', () => {
    it('redirects authenticated admin on GuestRoute to /admin', () => {
      useAuthStore.setState({
        token: 'jwt-admin',
        user: { id: 1, username: 'admin', role: 'admin' },
        isAuthenticated: true,
      });

      render(
        <GuestRoute>
          <div>Login View</div>
        </GuestRoute>
      );

      expect(replaceMock).toHaveBeenCalledWith('/admin');
    });

    it('redirects non-admin member away from AdminRoute to / and renders children for admin', () => {
      useAuthStore.setState({
        token: 'jwt-member',
        user: { id: 4, username: 'dino', role: 'user' },
        isAuthenticated: true,
      });

      const { unmount } = render(
        <AdminRoute>
          <div data-testid="cms-panel">Secret CMS</div>
        </AdminRoute>
      );
      expect(replaceMock).toHaveBeenCalledWith('/');
      expect(screen.queryByTestId('cms-panel')).not.toBeInTheDocument();
      unmount();

      useAuthStore.setState({
        token: 'jwt-admin',
        user: { id: 1, username: 'tests', role: 'admin' },
        isAuthenticated: true,
      });

      render(
        <AdminRoute>
          <div data-testid="cms-panel">Secret CMS</div>
        </AdminRoute>
      );
      expect(screen.getByTestId('cms-panel')).toBeInTheDocument();
    });
  });
});
