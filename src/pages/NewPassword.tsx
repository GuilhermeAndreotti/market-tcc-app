import { Button, Form, Input } from 'antd';
import { Navigate, useNavigate } from 'react-router-dom';
import { useSession } from '../auth/session';
import { AuthLayout } from '../components/AuthLayout';
import { api } from '../lib/api';
import { useAction } from '../lib/queries';

interface Fields {
  current: string;
  password: string;
  confirmation: string;
}

export function NewPassword() {
  const { admin, logout } = useSession();
  const navigate = useNavigate();
  const change = useAction(
    ({ current, password }: Fields) =>
      api.auth.changePassword(current, password),
    { success: 'Senha criada.', onSuccess: () => navigate('/painel') },
  );

  if (!admin.firstAccess && !change.isSuccess) {
    return <Navigate to="/painel" replace />;
  }
  return (
    <AuthLayout
      title="Crie a sua senha"
      description="Este é o seu primeiro acesso. Troque a senha provisória para continuar."
    >
      <Form layout="vertical" requiredMark={false} onFinish={change.mutate}>
        <Form.Item
          name="current"
          label="Senha provisória"
          rules={[{ required: true, message: 'Informe a senha provisória.' }]}
        >
          <Input.Password size="large" autoComplete="current-password" />
        </Form.Item>
        <Form.Item
          name="password"
          label="Nova senha"
          extra="Ao menos 8 caracteres."
          rules={[
            { required: true, message: 'Informe a nova senha.' },
            { min: 8, message: 'Use ao menos 8 caracteres.' },
          ]}
        >
          <Input.Password
            size="large"
            maxLength={72}
            autoComplete="new-password"
          />
        </Form.Item>
        <Form.Item
          name="confirmation"
          label="Repita a nova senha"
          dependencies={['password']}
          rules={[
            { required: true, message: 'Repita a nova senha.' },
            ({ getFieldValue }) => ({
              validator: (_, value) =>
                !value || value === getFieldValue('password')
                  ? Promise.resolve()
                  : Promise.reject(new Error('As senhas não são iguais.')),
            }),
          ]}
        >
          <Input.Password size="large" autoComplete="new-password" />
        </Form.Item>
        <Button
          type="primary"
          size="large"
          htmlType="submit"
          block
          loading={change.isPending}
        >
          Salvar senha
        </Button>
        <Button type="text" block onClick={logout}>
          Sair
        </Button>
      </Form>
    </AuthLayout>
  );
}
