import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAppDispatch } from '../../store/hooks';
import { setSession } from '../../store/slices/authSlice';
import api from '../api';

export function useLoginMutation() {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (credentials: { email: string; password: string }) => (await api.post('/auth/login', credentials)).data,
    onSuccess: (session) => {
      queryClient.removeQueries();
      dispatch(setSession(session));
    }
  });
}

export function useRegisterMutation() {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (credentials: { username: string; email: string; password: string; confirmPassword: string }) => (await api.post('/auth/register', credentials)).data,
    onSuccess: (session) => {
      queryClient.removeQueries();
      dispatch(setSession(session));
    }
  });
}

export function useLogoutMutation() {
  return useMutation({
    mutationFn: async (refreshToken: string) => (await api.post('/auth/logout', { refreshToken })).data
  });
}
