import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAppSelector } from '../../store/hooks';
import api from '../api';
import { queryKeys } from './keys';

export function useUserProfile() {
  const token = useAppSelector((state) => state.auth.token);
  return useQuery({
    queryKey: queryKeys.profile,
    queryFn: async () => (await api.get('/users/profile')).data,
    enabled: Boolean(token)
  });
}

export function useUser(id?: string) {
  return useQuery({
    queryKey: queryKeys.user(id || ''),
    queryFn: async () => (await api.get(`/users/${id}`)).data,
    enabled: Boolean(id)
  });
}

export function useUpdateUserProfileMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (formData: FormData) => (await api.put('/users/profile', formData)).data,
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.profile, data.user);
      queryClient.invalidateQueries({ queryKey: queryKeys.profile });
    }
  });
}
