import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Button, Result, Spin } from 'antd';
import { useEffect, useMemo } from 'react';
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { errorMessage, session, SESSION_EXPIRED } from '../lib/http';
import { SessionContext } from './session';

/** Exige login e, no primeiro acesso, a troca da senha provisória. */
export function RequireSession() {
  const location = useLocation();
  const navigate = useNavigate();
  const client = useQueryClient();
  const hasToken = session.get() !== null;
  const me = useQuery({
    queryKey: ['me'],
    queryFn: api.auth.me,
    enabled: hasToken,
    retry: false,
  });

  useEffect(() => {
    const onExpired = () => {
      client.clear();
      navigate('/entrar', { replace: true });
    };
    window.addEventListener(SESSION_EXPIRED, onExpired);
    return () => window.removeEventListener(SESSION_EXPIRED, onExpired);
  }, [client, navigate]);

  const value = useMemo(
    () =>
      me.data && {
        admin: me.data,
        canIntegrate: me.data.isMaster || me.data.canIntegrate,
        logout: () => {
          session.clear();
          client.clear();
          navigate('/entrar');
        },
      },
    [me.data, client, navigate],
  );

  if (!hasToken) {
    // Guarda o destino inteiro: a volta do Mercado Livre traz dados na URL.
    const from = location.pathname + location.search;
    return <Navigate to="/entrar" replace state={{ from }} />;
  }
  if (me.isError) {
    return (
      <Result
        status="warning"
        title="Não foi possível abrir o Market"
        subTitle={errorMessage(me.error)}
        extra={<Button onClick={() => me.refetch()}>Tentar de novo</Button>}
      />
    );
  }
  if (!value) return <Spin fullscreen />;
  if (value.admin.firstAccess && location.pathname !== '/nova-senha') {
    return <Navigate to="/nova-senha" replace />;
  }
  return (
    <SessionContext value={value}>
      <Outlet />
    </SessionContext>
  );
}
