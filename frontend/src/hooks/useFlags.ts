import { useQuery, useMutation, useQueryClient, useInfiniteQuery } from '@tanstack/react-query';
import * as api from '../api/client';

export const useFlags = (search?: string) => {
  return useInfiniteQuery({
    queryKey: ['flags', search],
    queryFn: ({ pageParam }) => api.getFlags({ pageParam, search }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
  });
};

export const useFlag = (id: string | null) => {
  return useQuery({
    queryKey: ['flags', id],
    queryFn: () => api.getFlag(id!),
    enabled: !!id,
  });
};

export const useCreateFlag = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.createFlag,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['flags'] });
    },
  });
};

export const useUpdateFlag = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<api.FeatureFlag> }) =>
      api.updateFlag(id, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['flags'] });
      queryClient.invalidateQueries({ queryKey: ['flags', data.id] });
    },
  });
};

export const useDeleteFlag = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.deleteFlag,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['flags'] });
    },
  });
};
