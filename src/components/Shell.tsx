import {
  AppstoreOutlined,
  CarOutlined,
  LogoutOutlined,
  MenuOutlined,
  MessageOutlined,
  SwapOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { Button, Drawer } from 'antd';
import { useState, type ReactNode } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useSession } from '../auth/session';
import { queries } from '../lib/queries';
import { Logo } from './Logo';

function Navigation({ onNavigate }: { onNavigate?: () => void }) {
  const { admin, canIntegrate, logout } = useSession();
  const { data: integration } = useQuery(queries.integration());
  const { data: questions } = useQuery({
    ...queries.questions(),
    enabled: canIntegrate && integration?.connected === true,
  });
  const pending = questions?.filter((question) => !question.answered).length;

  const link = (to: string, icon: ReactNode, label: string, badge?: number) => (
    <NavLink to={to} onClick={onNavigate}>
      {icon}
      <span>{label}</span>
      {!!badge && <b aria-label={`${badge} sem resposta`}>{badge}</b>}
    </NavLink>
  );

  return (
    <div className="nav">
      <Logo />
      <nav>
        {link('/painel', <AppstoreOutlined />, 'Painel')}
        {link('/veiculos', <CarOutlined />, 'Veículos')}
        {canIntegrate &&
          link('/perguntas', <MessageOutlined />, 'Perguntas', pending)}
        {admin.isMaster && (
          <>
            {link('/integracao', <SwapOutlined />, 'Integração')}
            {link('/equipe', <TeamOutlined />, 'Equipe')}
          </>
        )}
      </nav>
      <div className="nav__user">
        <div>
          <strong>{admin.name}</strong>
          <span>{admin.isMaster ? 'Administrador principal' : 'Equipe'}</span>
        </div>
        <button type="button" onClick={logout} aria-label="Sair" title="Sair">
          <LogoutOutlined />
        </button>
      </div>
    </div>
  );
}

export function Shell() {
  const [open, setOpen] = useState(false);
  return (
    <div className="shell">
      <aside className="shell__sidebar">
        <Navigation />
      </aside>
      <div className="shell__topbar">
        <Logo />
        <Button
          type="text"
          aria-label="Abrir menu"
          icon={<MenuOutlined />}
          onClick={() => setOpen(true)}
        />
      </div>
      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        placement="left"
        size={270}
        closable={false}
        styles={{ body: { padding: 0 } }}
      >
        <Navigation onNavigate={() => setOpen(false)} />
      </Drawer>
      <main className="shell__content">
        <Outlet />
      </main>
    </div>
  );
}
