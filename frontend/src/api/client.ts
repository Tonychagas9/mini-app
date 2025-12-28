import axios from 'axios';

export const api = axios.create({
  baseURL: '/api', // Vite proxy will handle this
});

export interface FeatureFlag {
  id: string;
  key: string;
  description?: string;
  enabled: boolean;
  rolloutPercentage: number;
  createdAt: string;
  updatedAt: string;
}

export const getFlags = async ({ pageParam, search }: { pageParam?: string; search?: string }) => {
  const { data } = await api.get<{ items: FeatureFlag[]; nextCursor?: string }>('/flags', {
    params: {
      cursor: pageParam,
      limit: 10,
      search,
    }
  });
  return data;
};

export const getFlag = async (id: string) => {
  const { data } = await api.get<FeatureFlag>(`/flags/${id}`);
  return data;
};

export const createFlag = async (flag: Partial<FeatureFlag>) => {
  const { data } = await api.post<FeatureFlag>('/flags', flag);
  return data;
};

export const updateFlag = async (id: string, flag: Partial<FeatureFlag>) => {
  const { data } = await api.patch<FeatureFlag>(`/flags/${id}`, flag);
  return data;
};

export const deleteFlag = async (id: string) => {
  await api.delete(`/flags/${id}`);
};

export const evaluateFlag = async (key: string, userId: string) => {
  const { data } = await api.get<{ active: boolean; reason: any }>('/evaluate', {
    params: { key, userId },
  });
  return data;
};
