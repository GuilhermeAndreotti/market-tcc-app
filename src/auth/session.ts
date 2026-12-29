import { createContext, use } from 'react';
import type { Admin } from '../lib/types';

export interface Session {
  admin: Admin;
  /** Pode publicar, encerrar e responder no Mercado Livre. */
  canIntegrate: boolean;
  logout: () => void;
}

export const SessionContext = createContext<Session | null>(null);

export function useSession(): Session {
  const session = use(SessionContext);
  if (!session) throw new Error('useSession fora de <RequireSession>');
  return session;
}
