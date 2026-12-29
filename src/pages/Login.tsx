import { useQueryClient } from '@tanstack/react-query';
import { Alert, Button, Form, Input } from 'antd';
import { useMutation } from '@tanstack/react-query';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../components/AuthLayout';
import { api } from '../lib/api';
import { errorMessage, session } from '../lib/http';

export function Login() {
  const navigate = useNavigate();
  const client = useQueryClient();
  const from =
    (useLocation().state as { from?: string } | null)?.from ?? '/painel';

  const login = useMutation({
    mutationFn: (data: { login: string; password: string }) =>
      api.auth.login(data.login, data.password),
    onSuccess: ({ token, admin }) => {
      session.set(token);
      client.setQueryData(['me'], admin);
      navigate(from, { replace: true });
    },
  });

  if (session.get() && !login.isSuccess) return <Navigate to={from} replace />;

  return (
    <AuthLayout
      title="Entrar"
      description="Use o login que o administrador passou para você."
    >
      <Form layout="vertical" requiredMark={false} onFinish={login.mutate}>
        {login.isError && (
          <Alert type="error" showIcon title={errorMessage(login.error)} />
        )}
        <Form.Item
          name="login"
          label="Login"
          rules={[{ required: true, message: 'Informe o login.' }]}
        >
          <Input size="large" autoComplete="username" autoFocus />
        </Form.Item>
        <Form.Item
          name="password"
          label="Senha"
          rules={[{ required: true, message: 'Informe a senha.' }]}
        >
          <Input.Password size="large" autoComplete="current-password" />
        </Form.Item>
        <Button
          type="primary"
          size="large"
          htmlType="submit"
          block
          loading={login.isPending}
        >
          Entrar
        </Button>
      </Form>
    </AuthLayout>
  );
}
