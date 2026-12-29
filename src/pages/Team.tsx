import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { App, Button, Form, Input, Modal, Switch, Typography } from 'antd';
import { useState } from 'react';
import { Empty, Loaded, PageHeader } from '../components/Page';
import { api } from '../lib/api';
import { queries, useAction } from '../lib/queries';
import type { Admin, AdminInput } from '../lib/types';

export function Team() {
  const { modal } = App.useApp();
  const admins = useQuery(queries.admins());
  const [editing, setEditing] = useState<Admin | 'new' | null>(null);
  const update = useAction(
    ({ id, canIntegrate }: { id: string; canIntegrate: boolean }) =>
      api.admins.update(id, { canIntegrate }),
    { success: 'Permissão alterada.' },
  );
  const remove = useAction(api.admins.remove, { success: 'Acesso removido.' });

  const confirmRemoval = (admin: Admin) =>
    modal.confirm({
      title: `Remover o acesso de ${admin.name}?`,
      content: 'A pessoa sai do sistema na hora. Os veículos não mudam.',
      okText: 'Remover acesso',
      okButtonProps: { danger: true },
      cancelText: 'Cancelar',
      onOk: () => remove.mutateAsync(admin.id).catch(() => undefined),
    });

  return (
    <>
      <PageHeader
        title="Equipe"
        description="Quem entra no sistema e quem pode mexer nos anúncios."
        actions={
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setEditing('new')}
          >
            Adicionar pessoa
          </Button>
        }
      />
      <Loaded query={admins}>
        {(list) =>
          list.length === 0 ? (
            <Empty title="Só você, por enquanto">
              Adicione quem cuida do pátio e dos anúncios com você.
            </Empty>
          ) : (
            <ul className="team">
              {list.map((admin) => (
                <li key={admin.id}>
                  <div className="team__person">
                    <strong>{admin.name}</strong>
                    <span>
                      {admin.login}
                      {admin.firstAccess && ' (ainda não entrou)'}
                    </span>
                  </div>
                  <span className="team__phone">{admin.phone}</span>
                  <label>
                    <Switch
                      size="small"
                      checked={admin.canIntegrate}
                      loading={
                        update.isPending && update.variables.id === admin.id
                      }
                      onChange={(canIntegrate) =>
                        update.mutate({ id: admin.id, canIntegrate })
                      }
                    />
                    Pode anunciar
                  </label>
                  <div className="team__actions">
                    <Button
                      type="text"
                      icon={<EditOutlined />}
                      aria-label={`Editar ${admin.name}`}
                      onClick={() => setEditing(admin)}
                    />
                    <Button
                      type="text"
                      danger
                      icon={<DeleteOutlined />}
                      aria-label={`Remover ${admin.name}`}
                      onClick={() => confirmRemoval(admin)}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )
        }
      </Loaded>
      {editing && (
        <PersonModal
          admin={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
}

function PersonModal({
  admin,
  onClose,
}: {
  admin: Admin | null;
  onClose: () => void;
}) {
  const { modal } = App.useApp();
  const [form] = Form.useForm<AdminInput>();
  const create = useAction(api.admins.create, {
    onSuccess: ({ admin: created, emailSent, temporaryPassword }) => {
      onClose();
      modal.success({
        title: `${created.name} já pode entrar`,
        content: emailSent ? (
          `Enviamos a senha provisória para ${created.login}.`
        ) : (
          <>
            <p>
              Passe esta senha provisória para a pessoa. Ela não aparece de
              novo.
            </p>
            <Typography.Text className="temporary-password" copyable>
              {temporaryPassword ?? ''}
            </Typography.Text>
          </>
        ),
        okText: 'Concluir',
      });
    },
  });
  const update = useAction(
    ({ name, phone, canIntegrate }: AdminInput) =>
      api.admins.update(admin!.id, { name, phone, canIntegrate }),
    { success: 'Dados salvos.', onSuccess: onClose },
  );

  return (
    <Modal
      open
      title={admin ? `Editar ${admin.name}` : 'Adicionar pessoa'}
      okText={admin ? 'Salvar' : 'Adicionar'}
      cancelText="Cancelar"
      confirmLoading={create.isPending || update.isPending}
      onOk={form.submit}
      onCancel={onClose}
    >
      <Form
        form={form}
        layout="vertical"
        requiredMark={false}
        initialValues={admin ?? { canIntegrate: false }}
        onFinish={(values) =>
          admin ? update.mutate(values) : create.mutate(values)
        }
      >
        <Form.Item
          name="name"
          label="Nome"
          rules={[
            { required: true, whitespace: true, message: 'Informe o nome.' },
          ]}
        >
          <Input maxLength={80} />
        </Form.Item>
        {!admin && (
          <Form.Item
            name="login"
            label="E-mail"
            extra="É com ele que a pessoa entra."
            rules={[
              { required: true, message: 'Informe o e-mail.' },
              { type: 'email', message: 'E-mail inválido.' },
            ]}
          >
            <Input type="email" />
          </Form.Item>
        )}
        <Form.Item
          name="phone"
          label="Telefone"
          rules={[
            {
              required: true,
              whitespace: true,
              message: 'Informe o telefone.',
            },
          ]}
        >
          <Input type="tel" maxLength={20} />
        </Form.Item>
        <Form.Item
          name="canIntegrate"
          label="Pode anunciar no Mercado Livre"
          extra="Publicar, editar e encerrar anúncios e responder perguntas."
          valuePropName="checked"
        >
          <Switch />
        </Form.Item>
      </Form>
    </Modal>
  );
}
