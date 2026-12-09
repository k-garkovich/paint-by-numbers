import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAppSelector } from '../../store/hooks';
import api from '../api';
import { queryKeys } from './keys';
import { invalidatePaintingData } from './shared';

export function useTemplates() {
  const token = useAppSelector((state) => state.auth.token);
  return useQuery({
    queryKey: queryKeys.templates,
    queryFn: async () => (await api.get('/templates')).data,
    enabled: Boolean(token)
  });
}

export function useCloneTemplateMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => (await api.post(`/templates/${id}/clone`, {})).data,
    onSuccess: () => invalidatePaintingData(queryClient)
  });
}
