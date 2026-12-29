import { Navigate, Outlet } from 'react-router-dom';
import { useSession } from './session';

/** A API também confere; aqui é só para não mostrar uma tela sem uso. */
export function RequirePermission({ master = false }: { master?: boolean }) {
  const { admin, canIntegrate } = useSession();
  const allowed = master ? admin.isMaster : canIntegrate;
  return allowed ? <Outlet /> : <Navigate to="/painel" replace />;
}
