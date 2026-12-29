import axios, { isAxiosError } from 'axios';

const TOKEN_KEY = 'market.token';
export const SESSION_EXPIRED = 'market:session-expired';

export const API_URL = import.meta.env.VITE_API_URL ?? '';

export const session = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export const http = axios.create({ baseURL: `${API_URL}/api` });

http.interceptors.request.use((config) => {
  const token = session.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

http.interceptors.response.use(undefined, (error) => {
  // No login, 401 é senha errada, e não sessão vencida.
  if (isAxiosError(error) && error.response?.status === 401 && session.get()) {
    session.clear();
    window.dispatchEvent(new Event(SESSION_EXPIRED));
  }
  return Promise.reject(error);
});

/** Mensagem que a API mandou, ou uma genérica quando ela nem respondeu. */
export function errorMessage(error: unknown): string {
  if (!isAxiosError<{ message?: string | string[] }>(error)) {
    return 'Algo deu errado. Tente de novo.';
  }
  if (!error.response || error.response.status === 504) {
    return 'Sem conexão com o servidor. Verifique se a API está no ar.';
  }
  if (error.response.status === 429) {
    return 'Muitas tentativas. Espere um minuto e tente de novo.';
  }
  const message = error.response.data?.message;
  if (Array.isArray(message)) return message.join(' ');
  return message || 'O servidor não conseguiu responder. Tente de novo.';
}
