import { useQuery } from '@tanstack/react-query';
import { Alert, Button, Drawer, Form, Input, InputNumber } from 'antd';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { formatMoney, formatNumber, vehicleName } from '../lib/format';
import { thousands } from '../lib/inputs';
import { queries, useAction } from '../lib/queries';
import type { ListingInput, Vehicle } from '../lib/types';
import { Photo } from './Photo';

/** Dados do anúncio, com a prévia ao lado. */
export function ListingDrawer({
  vehicle,
  open,
  onClose,
}: {
  vehicle: Vehicle;
  open: boolean;
  onClose: () => void;
}) {
  const [form] = Form.useForm<ListingInput>();
  const values = Form.useWatch([], form) as Partial<ListingInput> | undefined;
  const { data: integration } = useQuery(queries.integration());
  const active = vehicle.listing?.status === 'active';
  const { missingToPublish: missing } = vehicle;

  const save = useAction(
    (data: ListingInput) => api.vehicles.saveListing(vehicle.id, data),
    {
      onSuccess: onClose,
      success: active ? undefined : 'Rascunho salvo.',
    },
  );
  const publish = useAction(
    async (data: ListingInput) => {
      await api.vehicles.saveListing(vehicle.id, data);
      return api.vehicles.publish(vehicle.id);
    },
    { onSuccess: onClose, success: 'Anúncio no ar.' },
  );
  const busy = save.isPending || publish.isPending;
  const canPublish = integration?.connected && missing.length === 0;

  const submit = async (action: (data: ListingInput) => void) => {
    const data = await form.validateFields().catch(() => null);
    if (data) action(data);
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      size={920}
      destroyOnHidden
      title={active ? 'Editar anúncio' : 'Anunciar no Mercado Livre'}
      footer={
        <div className="drawer-actions">
          {active ? (
            <Button
              type="primary"
              loading={busy}
              onClick={() => submit(save.mutate)}
            >
              Atualizar anúncio
            </Button>
          ) : (
            <>
              <Button
                disabled={publish.isPending}
                loading={save.isPending}
                onClick={() => submit(save.mutate)}
              >
                Salvar rascunho
              </Button>
              <Button
                className="button-ml"
                disabled={!canPublish || save.isPending}
                loading={publish.isPending}
                onClick={() => submit(publish.mutate)}
              >
                Publicar anúncio
              </Button>
            </>
          )}
        </div>
      }
    >
      <div className="listing-editor">
        <Form
          form={form}
          layout="vertical"
          requiredMark={false}
          initialValues={{
            title:
              vehicle.listing?.title ||
              [vehicle.brand, vehicle.model, vehicle.trim, vehicle.year]
                .filter(Boolean)
                .join(' ')
                .slice(0, 60),
            price: vehicle.price,
            description: vehicle.listing?.description,
            contactSchedule: vehicle.listing?.contactSchedule,
          }}
        >
          {!active && missing.length > 0 && (
            <Alert
              type="warning"
              showIcon
              title="Falta completar o cadastro"
              description={
                <>
                  Preencha {missing.join(', ')} em{' '}
                  <Link to={`/veiculos/${vehicle.id}/editar`}>
                    Editar veículo
                  </Link>{' '}
                  para publicar.
                </>
              }
            />
          )}
          {!active && integration && !integration.connected && (
            <Alert
              type="warning"
              showIcon
              title="Nenhuma conta do Mercado Livre conectada"
              description="Você pode salvar o rascunho. Para publicar, o administrador principal precisa conectar a conta em Integração."
            />
          )}
          <Form.Item
            name="title"
            label="Título"
            rules={[
              {
                required: true,
                whitespace: true,
                message: 'Informe o título.',
              },
            ]}
          >
            <Input maxLength={60} showCount />
          </Form.Item>
          <Form.Item
            name="price"
            label="Preço"
            rules={[{ required: true, message: 'Informe o preço.' }]}
          >
            <InputNumber
              {...thousands}
              prefix="R$"
              min={1}
              max={99_999_999}
              precision={0}
              controls={false}
            />
          </Form.Item>
          <Form.Item
            name="contactSchedule"
            label="Horário de contato"
            rules={[
              {
                required: true,
                whitespace: true,
                message: 'Informe o horário de contato.',
              },
            ]}
          >
            <Input
              maxLength={50}
              placeholder="Ex.: segunda a sábado, das 9h às 18h"
            />
          </Form.Item>
          <Form.Item
            name="description"
            label="Descrição"
            rules={[
              {
                required: true,
                whitespace: true,
                message: 'Informe a descrição.',
              },
            ]}
          >
            <Input.TextArea
              rows={7}
              maxLength={5000}
              placeholder="Estado de conservação, revisões, documentação, formas de pagamento…"
            />
          </Form.Item>
        </Form>

        <aside className="listing-preview" aria-label="Prévia do anúncio">
          <Photo image={vehicle.images[0]} alt={vehicleName(vehicle)} />
          <div>
            <span className="listing-preview__specs">
              {[
                vehicle.year,
                vehicle.kilometers !== null &&
                  `${formatNumber(vehicle.kilometers)} km`,
              ]
                .filter(Boolean)
                .join(' | ')}
            </span>
            <h3>{values?.title || 'Título do anúncio'}</h3>
            <strong>
              {values?.price ? formatMoney(values.price) : 'R$ –'}
            </strong>
            <p>{values?.description || 'A descrição aparece aqui.'}</p>
            <small>{values?.contactSchedule}</small>
          </div>
        </aside>
      </div>
    </Drawer>
  );
}
