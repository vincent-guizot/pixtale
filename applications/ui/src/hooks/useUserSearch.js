import { useQuery } from '@tanstack/react-query';
import { usersApi } from '@/api/users.api';

export function useUserSearch(search, options = {}) {
  const cleanSearch = String(search || '').trim();
  const { limit = 20, enabled = true, ...rest } = options;

  return useQuery({
    queryKey: ['users', 'search', cleanSearch, limit],
    queryFn: () => usersApi.search({ search: cleanSearch || undefined, limit }),
    enabled,
    ...rest,
  });
}
