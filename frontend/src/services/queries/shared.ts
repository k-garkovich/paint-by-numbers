import { useQueryClient } from '@tanstack/react-query';
import type { AxiosError } from 'axios';
import { queryKeys } from './keys';

export const invalidatePaintingData = async (queryClient: ReturnType<typeof useQueryClient>) => {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: queryKeys.paintings }),
    queryClient.invalidateQueries({ queryKey: ['painting'] })
  ]);
};

export const invalidatePageData = async (queryClient: ReturnType<typeof useQueryClient>) => {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: queryKeys.pages }),
    queryClient.invalidateQueries({ queryKey: queryKeys.favoritePages }),
    invalidatePaintingData(queryClient)
  ]);
};

export function getApiError(error: unknown, fallback: string): { message: string; errors?: Array<{ field: string; message: string }> } {
  const axiosError = error as AxiosError<{ message?: string; errors?: Array<{ field: string; message: string }> }>;
  return {
    message: axiosError.response?.data?.message || (error instanceof Error ? error.message : fallback),
    errors: axiosError.response?.data?.errors
  };
}
