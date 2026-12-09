export const queryKeys = {
  paintings: ['paintings'] as const,
  painting: (id: string) => ['painting', id] as const,
  pages: ['pages'] as const,
  pagesByPainting: (id: string) => ['pages', 'painting', id] as const,
  page: (id: string) => ['pages', 'detail', id] as const,
  favoritePages: ['pages', 'favorites'] as const,
  colorCodes: (pageId: string) => ['colorCodes', pageId] as const,
  templates: ['templates'] as const,
  favorites: ['favorites'] as const,
  profile: ['profile'] as const,
  user: (id: string) => ['user', id] as const
};
