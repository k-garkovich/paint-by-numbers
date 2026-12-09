import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../api';
import { queryKeys } from './keys';

export function usePublicGallery(page: number, limit: number, sort: string) {
  return useQuery({
    queryKey: queryKeys.publicGalleryPage(page, limit, sort),
    queryFn: async () => (await api.get('/public-gallery', { params: { page, limit, sort } })).data
  });
}

export function usePublicCode(id?: string) {
  return useQuery({
    queryKey: queryKeys.publicCode(id || ''),
    queryFn: async () => (await api.get(`/public-gallery/${id}`)).data,
    enabled: Boolean(id)
  });
}

export function usePublishPublicCodeMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (formData: FormData) => (await api.post('/public-gallery/publish', formData)).data.publicColorCode,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.publicGallery })
  });
}

export function useLikePublicCodeMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => (await api.post(`/public-gallery/${id}/like`, {})).data.publicCode,
    onSuccess: async (publicCode) => {
      queryClient.setQueryData(queryKeys.publicCode(publicCode._id), publicCode);
      await queryClient.invalidateQueries({ queryKey: queryKeys.publicGallery });
    }
  });
}

export function useSavePublicCodeMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => (await api.post(`/public-gallery/${id}/save`, {})).data.publicCode,
    onSuccess: async (publicCode) => {
      queryClient.setQueryData(queryKeys.publicCode(publicCode._id), publicCode);
      await queryClient.invalidateQueries({ queryKey: queryKeys.publicGallery });
    }
  });
}
