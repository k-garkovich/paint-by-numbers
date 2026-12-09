import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAppSelector } from '../../store/hooks';
import api from '../api';
import { queryKeys } from './keys';
import { invalidatePageData } from './shared';

export function usePagesByPainting(paintingId?: string) {
  const token = useAppSelector((state) => state.auth.token);
  return useQuery({
    queryKey: queryKeys.pagesByPainting(paintingId || ''),
    queryFn: async () => (await api.get(`/pages/painting/${paintingId}`)).data,
    enabled: Boolean(token && paintingId)
  });
}

export function usePage(id?: string) {
  const token = useAppSelector((state) => state.auth.token);
  return useQuery({
    queryKey: queryKeys.page(id || ''),
    queryFn: async () => (await api.get(`/pages/${id}`)).data,
    enabled: Boolean(token && id)
  });
}

export function useFavoritePages() {
  const token = useAppSelector((state) => state.auth.token);
  return useQuery({
    queryKey: queryKeys.favoritePages,
    queryFn: async () => (await api.get('/pages/favorites')).data,
    enabled: Boolean(token)
  });
}

export function useCreatePageMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ paintingId, pageNumber, imageFile, status, title }: { paintingId: string; pageNumber: string; imageFile?: File | null; status?: string; title?: string }) => {
      const data = new FormData();
      data.append('paintingId', paintingId);
      data.append('pageNumber', pageNumber);
      data.append('status', status || 'not_started');
      if (title) data.append('title', title);
      if (imageFile) data.append('image', imageFile);
      return (await api.post('/pages', data)).data.page;
    },
    onSuccess: () => invalidatePageData(queryClient)
  });
}

export function useEditPageMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, title, pageNumber, imageFile }: { id: string; title?: string; pageNumber?: string; imageFile?: File | null }) => {
      const data = new FormData();
      if (title !== undefined) data.append('title', title);
      if (pageNumber !== undefined) data.append('pageNumber', pageNumber);
      if (imageFile) data.append('image', imageFile);
      return (await api.put(`/pages/${id}`, data)).data.page;
    },
    onSuccess: async (page, variables) => {
      queryClient.setQueryData(queryKeys.page(variables.id), page);
      await invalidatePageData(queryClient);
    }
  });
}

export function useUpdatePageMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status, materials, rating }: { id: string; status?: string; materials?: string[]; rating?: number }) =>
      (await api.put(`/pages/${id}`, { status, materials, rating })).data.page,
    onSuccess: async (page, variables) => {
      queryClient.setQueryData(queryKeys.page(variables.id), page);
      await invalidatePageData(queryClient);
    }
  });
}

export function useDeletePageMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/pages/${id}`);
      return id;
    },
    onSuccess: () => invalidatePageData(queryClient)
  });
}

export function useTogglePageFavoriteMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => (await api.post(`/pages/${id}/favorite`, {})).data.page,
    onSuccess: async (page) => {
      queryClient.setQueryData(queryKeys.page(page._id), page);
      await invalidatePageData(queryClient);
    }
  });
}
