import {
  queryOptions,
  useMutation,
  useQueryClient,
  type QueryKey,
} from '@tanstack/react-query';
import { App } from 'antd';
import { api } from './api';
import { errorMessage } from './http';
import type { VehicleQuery } from './types';

export const queries = {
  dashboard: () =>
    queryOptions({ queryKey: ['dashboard'], queryFn: api.dashboard }),
  vehicles: (query: VehicleQuery) =>
    queryOptions({
      queryKey: ['vehicles', 'list', query],
      queryFn: () => api.vehicles.list(query),
      placeholderData: (previous) => previous,
    }),
  vehicle: (id: string) =>
    queryOptions({
      queryKey: ['vehicles', 'detail', id],
      queryFn: () => api.vehicles.find(id),
    }),
  catalog: () =>
    queryOptions({
      queryKey: ['catalog'],
      queryFn: api.vehicles.catalog,
      staleTime: Infinity,
    }),
  questions: (vehicleId?: string) =>
    queryOptions({
      queryKey: ['questions', vehicleId ?? 'all'],
      queryFn: () => api.questions.list(vehicleId),
    }),
  integration: () =>
    queryOptions({
      queryKey: ['integration'],
      queryFn: api.integration.status,
    }),
  admins: () =>
    queryOptions({ queryKey: ['admins'], queryFn: api.admins.list }),
};

/**
 * Ação que altera dados: mostra o erro da API e, no fim, recarrega o que está na
 * tela. Quase tudo aqui se cruza (vender muda painel, lista e perguntas), então
 * recarregar só um pedaço deixaria telas desatualizadas.
 */
export function useAction<Input = void, Output = unknown>(
  action: (input: Input) => Promise<Output>,
  options: {
    success?: string;
    /** Consulta que deixa de existir com a ação e não deve ser recarregada. */
    removes?: QueryKey;
    onSuccess?: (output: Output) => void;
  } = {},
) {
  const { message } = App.useApp();
  const client = useQueryClient();
  return useMutation({
    mutationFn: action,
    onSuccess: (output) => {
      if (options.success) void message.success(options.success);
      if (options.removes) client.removeQueries({ queryKey: options.removes });
      options.onSuccess?.(output);
    },
    onError: (error) => void message.error(errorMessage(error), 6),
    onSettled: () => client.invalidateQueries(),
  });
}
