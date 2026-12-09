import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAppSelector } from '../../store/hooks';
import api from '../api';
import { queryKeys } from './keys';
import { invalidatePaintingData } from './shared';

export function usePaintings() {
  const token = useAppSelector((state) => state.auth.token);
  return useQuery({
    queryKey: queryKeys.paintings,
    queryFn: async () => (await api.get('/paintings')).data,
    enabled: Boolean(token)
  });
}

export function usePainting(id?: string) {
  const token = useAppSelector((state) => state.auth.token);
  return useQuery({
    queryKey: queryKeys.painting(id || ''),
    queryFn: async () => (await api.get(`/paintings/${id}`)).data,
    enabled: Boolean(token && id)
  });
}

export function useCreatePaintingMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (formData: FormData) => (await api.post('/paintings', formData)).data.painting,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.paintings })
  });
}

export function useUpdatePaintingMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, formData }: { id: string; formData: FormData }) => (await api.put(`/paintings/${id}`, formData)).data.painting,
    onSuccess: async (painting) => {
      queryClient.setQueryData(queryKeys.painting(painting._id), painting);
      await invalidatePaintingData(queryClient);
    }
  });
}

export function useDeletePaintingMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/paintings/${id}`);
      return id;
    },
    onSuccess: async (_deletedId, id) => {
      queryClient.removeQueries({ queryKey: queryKeys.painting(id) });
      await invalidatePaintingData(queryClient);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.pages }),
        queryClient.invalidateQueries({ queryKey: queryKeys.favorites })
      ]);
    }
  });
}
