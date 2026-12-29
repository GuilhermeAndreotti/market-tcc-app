import { useQuery } from '@tanstack/react-query';
import { Alert, App, Button } from 'antd';
import { useEffect, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Loaded, PageHeader } from '../components/Page';
import { api } from '../lib/api';
import { formatDate, plural } from '../lib/format';
import { queries, useAction } from '../lib/queries';

/** O Mercado Livre devolve o usuário para cá com `code` e `state` na URL. */
export function Integration() {
  const { modal } = App.useApp();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const integration = useQuery(queries.integration());

  const authorize = useAction(api.integration.authorize, {
    onSuccess: ({ url }) => window.location.assign(url),
  });
  const connect = useAction(
    ({ code, state }: { code: string; state: string }) =>
      api.integration.connect(code, state),
    { success: 'Conta conectada.' },
  );
  const disconnect = useAction(api.integration.disconnect, {
    success: 'Conta desconectada.',
    removes: ['questions'],
  });

  const code = params.get('code');
  const state = params.get('state');
  const denied = params.get('error') !== null;
  const usedCode = useRef<string>(null);
  const { mutate } = connect;
  useEffect(() => {
    // O código vale uma vez só, e o StrictMode repete o efeito.
    if (!code || !state || usedCode.current === code) return;
    usedCode.current = code;
    mutate({ code, state });
    navigate('/integracao', { replace: true });
  }, [code, state, mutate, navigate]);

  const confirmDisconnect = () =>
    modal.confirm({
      title: 'Desconectar a conta?',
      content:
        'Os anúncios continuam no ar no Mercado Livre, mas não será possível editá-los nem responder perguntas por aqui.',
      okText: 'Desconectar',
      okButtonProps: { danger: true },
      cancelText: 'Cancelar',
      onOk: () => disconnect.mutateAsync().catch(() => undefined),
    });

  return (
    <>
      <PageHeader
        title="Integração"
        description="A conta do Mercado Livre em que os veículos são anunciados."
      />
      <Loaded query={integration}>
        {(data) => (
          <div className="integration">
            {data.driver === 'mock' && (
              <Alert
                type="info"
                showIcon
                title="Mercado Livre simulado"
                description="Nada é enviado de verdade: conexão, anúncios e perguntas são de exemplo. Para usar a conta real, mude MERCADO_LIVRE_DRIVER na API."
              />
            )}
            {denied && (
              <Alert
                type="warning"
                showIcon
                title="A autorização foi recusada no Mercado Livre."
              />
            )}
            <section
              className={`account ${data.connected ? 'account--on' : ''}`}
            >
              <div>
                <h2>
                  {data.connected
                    ? 'Conta conectada'
                    : 'Nenhuma conta conectada'}
                </h2>
                <p>
                  {data.connected
                    ? [
                        data.sellerId &&
                          (data.driver === 'mock'
                            ? data.sellerId
                            : `Vendedor ${data.sellerId}`),
                        data.connectedAt &&
                          `desde ${formatDate(data.connectedAt)}`,
                      ]
                        .filter(Boolean)
                        .join(', ')
                    : 'Você entra no Mercado Livre, autoriza o Market e volta para cá.'}
                </p>
              </div>
              {data.connected ? (
                <Button
                  loading={disconnect.isPending}
                  onClick={confirmDisconnect}
                >
                  Desconectar
                </Button>
              ) : (
                <Button
                  className="button-ml"
                  size="large"
                  loading={authorize.isPending || connect.isPending}
                  onClick={() => authorize.mutate()}
                >
                  Conectar conta
                </Button>
              )}
            </section>
            <dl className="integration__facts">
              <div>
                <dt>Quem pode anunciar</dt>
                <dd>
                  Você e quem tiver a permissão marcada em{' '}
                  <Link to="/equipe">Equipe</Link>.
                </dd>
              </div>
              <div>
                <dt>Anúncios ao mesmo tempo</dt>
                <dd>
                  {data.maxListings === 0
                    ? 'Sem limite definido no Market.'
                    : `Até ${plural(data.maxListings, 'anúncio', 'anúncios')} no ar.`}
                </dd>
              </div>
              <div>
                <dt>Validade do acesso</dt>
                <dd>
                  O Market renova sozinho. Se a conta ficar meses parada, pode
                  ser preciso conectar de novo.
                </dd>
              </div>
            </dl>
          </div>
        )}
      </Loaded>
    </>
  );
}
