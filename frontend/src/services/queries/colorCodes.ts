import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAppSelector } from '../../store/hooks';
import api from '../api';
import { queryKeys } from './keys';

export function useColorCodesByPage(pageId?: string) {
  const token = useAppSelector((state) => state.auth.token);
  return useQuery({
    queryKey: queryKeys.colorCodes(pageId || ''),
    queryFn: async () => (await api.get(`/color-codes/page/${pageId}`)).data,
    enabled: Boolean(token && pageId)
  });
}

export function useCreateColorCodeMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ pageId, ...data }: { pageId: string; colorCode: string; hexColor: string; markerNumber: string }) =>
      (await api.post('/color-codes', { pageId, ...data })).data.colorCode,
    onSuccess: (_colorCode, variables) => queryClient.invalidateQueries({ queryKey: queryKeys.colorCodes(variables.pageId) })
  });
}

export function useUpdateColorCodeMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; pageId: string; data: any }) => (await api.put(`/color-codes/${id}`, data)).data.colorCode,
    onSuccess: (_colorCode, variables) => queryClient.invalidateQueries({ queryKey: queryKeys.colorCodes(variables.pageId) })
  });
}

export function useDeleteColorCodeMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id }: { id: string; pageId: string }) => {
      await api.delete(`/color-codes/${id}`);
      return id;
    },
    onSuccess: (_id, variables) => queryClient.invalidateQueries({ queryKey: queryKeys.colorCodes(variables.pageId) })
  });
}

export function usePublishColorCodeMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, pageId }: { id: string; pageId: string }) => (await api.put(`/color-codes/${id}/publish`, {})).data.colorCode,
    onSuccess: (_data, variables) => queryClient.invalidateQueries({ queryKey: queryKeys.colorCodes(variables.pageId) })
  });
}

export function useReorderColorCodesMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ pageId, order }: { pageId: string; order: string[] }) => {
      await api.put(`/color-codes/page/${pageId}/reorder`, { order });
      return order;
    },
    onMutate: async ({ pageId, order }) => {
      const key = queryKeys.colorCodes(pageId);
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<any[]>(key);
      if (previous) {
        const byId = new Map(previous.map((colorCode) => [colorCode._id, colorCode]));
        queryClient.setQueryData(key, order.map((id) => byId.get(id)).filter(Boolean));
      }
      return { key, previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) queryClient.setQueryData(context.key, context.previous);
    },
    onSettled: (_data, _error, variables) => queryClient.invalidateQueries({ queryKey: queryKeys.colorCodes(variables.pageId) })
  });
}
