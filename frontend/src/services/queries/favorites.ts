import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAppSelector } from '../../store/hooks';
import api from '../api';
import { queryKeys } from './keys';

export function usePaintingFavorites() {
  const token = useAppSelector((state) => state.auth.token);
  return useQuery({
    queryKey: queryKeys.favorites,
    queryFn: async () => (await api.get('/favorites')).data,
    enabled: Boolean(token)
  });
}

export function useAddPaintingFavoriteMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => (await api.post(`/favorites/${id}`, {})).data.painting,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.favorites })
  });
}

export function useRemovePaintingFavoriteMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/favorites/${id}`);
      return id;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.favorites })
  });
}
