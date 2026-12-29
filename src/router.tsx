import {
  createBrowserRouter,
  Navigate,
  type RouteObject,
} from 'react-router-dom';
import { RequirePermission } from './auth/RequirePermission';
import { RequireSession } from './auth/RequireSession';
import { Shell } from './components/Shell';
import { Dashboard } from './pages/Dashboard';
import { Integration } from './pages/Integration';
import { Login } from './pages/Login';
import { NewPassword } from './pages/NewPassword';
import { NotFound } from './pages/NotFound';
import { Questions } from './pages/Questions';
import { Team } from './pages/Team';
import { VehicleDetail } from './pages/VehicleDetail';
import { VehicleForm } from './pages/VehicleForm';
import { Vehicles } from './pages/Vehicles';

const routes: RouteObject[] = [
  { path: '/entrar', element: <Login /> },
  {
    element: <RequireSession />,
    children: [
      { path: '/nova-senha', element: <NewPassword /> },
      {
        element: <Shell />,
        children: [
          { path: '/', element: <Navigate to="/painel" replace /> },
          { path: '/painel', element: <Dashboard /> },
          { path: '/veiculos', element: <Vehicles /> },
          { path: '/veiculos/novo', element: <VehicleForm /> },
          { path: '/veiculos/:id', element: <VehicleDetail /> },
          { path: '/veiculos/:id/editar', element: <VehicleForm /> },
          {
            element: <RequirePermission />,
            children: [{ path: '/perguntas', element: <Questions /> }],
          },
          {
            element: <RequirePermission master />,
            children: [
              { path: '/integracao', element: <Integration /> },
              // Endereço cadastrado no Mercado Livre como redirect_uri.
              { path: '/mercado-livre-integration', element: <Integration /> },
              { path: '/equipe', element: <Team /> },
            ],
          },
          { path: '*', element: <NotFound /> },
        ],
      },
    ],
  },
];

export const router = createBrowserRouter(routes);
