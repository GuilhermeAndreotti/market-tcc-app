import { PlusOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { Button } from 'antd';
import { Link } from 'react-router-dom';
import { useSession } from '../auth/session';
import { Empty, Loaded, PageHeader } from '../components/Page';
import { Photo } from '../components/Photo';
import { Plate } from '../components/Plate';
import {
  daysSince,
  formatMoney,
  plural,
  timeAgo,
  vehicleName,
} from '../lib/format';
import { queries } from '../lib/queries';
import type { Dashboard as DashboardData } from '../lib/types';

export function Dashboard() {
  const { admin } = useSession();
  const dashboard = useQuery(queries.dashboard());
  return (
    <>
      <PageHeader
        title={`Olá, ${admin.name.split(' ')[0]}`}
        description="O que está no pátio e o que precisa de você hoje."
        actions={
          <Link to="/veiculos/novo">
            <Button type="primary" icon={<PlusOutlined />}>
              Cadastrar veículo
            </Button>
          </Link>
        }
      />
      <Loaded query={dashboard}>
        {(data) =>
          data.counts.all === 0 ? (
            <Empty
              title="O pátio está vazio"
              action={
                <Link to="/veiculos/novo">
                  <Button type="primary">Cadastrar o primeiro veículo</Button>
                </Link>
              }
            >
              Cadastre um veículo para acompanhar o estoque por aqui.
            </Empty>
          ) : (
            <div className="dashboard">
              <Stock data={data} />
              <PendingQuestions />
              <Oldest data={data} />
            </div>
          )
        }
      </Loaded>
    </>
  );
}

function Stock({ data }: { data: DashboardData }) {
  const { stock, advertised } = data.counts;
  const total = stock + advertised;
  const share = total ? (advertised / total) * 100 : 0;
  return (
    <section className="stock">
      <div className="stock__value">
        <h2>Valor em estoque</h2>
        <strong>{formatMoney(data.stockValue)}</strong>
        <p>
          {plural(total, 'veículo', 'veículos')} no pátio
          {data.withoutPrice > 0 && `, ${data.withoutPrice} sem preço definido`}
        </p>
      </div>
      <div className="stock__split">
        <div
          className="stock__bar"
          role="img"
          aria-label={`${advertised} anunciados de ${total}`}
        >
          <i style={{ width: `${share}%` }} />
        </div>
        <Link to="/veiculos?status=advertised">
          <b>{advertised}</b> {advertised === 1 ? 'anunciado' : 'anunciados'}
        </Link>
        <Link to="/veiculos?status=stock">
          <b>{stock}</b> sem anúncio
        </Link>
      </div>
      <div className="stock__sold">
        <h2>Vendas no mês</h2>
        <strong>{formatMoney(data.soldValueThisMonth)}</strong>
        <p>
          {plural(data.soldThisMonth, 'veículo vendido', 'veículos vendidos')}
        </p>
      </div>
    </section>
  );
}

function PendingQuestions() {
  const { canIntegrate, admin } = useSession();
  const integration = useQuery(queries.integration());
  const connected = integration.data?.connected === true;
  const questions = useQuery({
    ...queries.questions(),
    enabled: canIntegrate && connected,
  });
  if (!canIntegrate) return null;
  const pending = questions.data?.filter((question) => !question.answered);

  return (
    <section className="card">
      <header>
        <h2>Perguntas sem resposta</h2>
        {!!pending?.length && <Link to="/perguntas">Responder</Link>}
      </header>
      {integration.data && !connected ? (
        <p className="card__note">
          Nenhuma conta do Mercado Livre conectada.{' '}
          {admin.isMaster && <Link to="/integracao">Conectar conta</Link>}
        </p>
      ) : questions.isError ? (
        <p className="card__note">
          Não foi possível buscar as perguntas no Mercado Livre.
        </p>
      ) : pending?.length === 0 ? (
        <p className="card__note">Tudo respondido.</p>
      ) : (
        <ul className="rows">
          {pending?.slice(0, 4).map((question) => (
            <li key={question.id}>
              <Link to="/perguntas">
                <span className="rows__main">
                  <strong className="rows__question">{question.text}</strong>
                  <span>
                    {vehicleName(question.vehicle)}, {timeAgo(question.askedAt)}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Oldest({ data }: { data: DashboardData }) {
  return (
    <section className="card">
      <header>
        <h2>Há mais tempo no pátio</h2>
        <Link to="/veiculos">Ver todos</Link>
      </header>
      {data.oldest.length === 0 ? (
        <p className="card__note">Nenhum veículo no pátio.</p>
      ) : (
        <ul className="rows">
          {data.oldest.map((vehicle) => (
            <li key={vehicle.id}>
              <Link to={`/veiculos/${vehicle.id}`}>
                <Photo image={vehicle.images[0]} />
                <span className="rows__main">
                  <strong>{vehicleName(vehicle)}</strong>
                  <span>
                    {vehicle.price ? formatMoney(vehicle.price) : 'Sem preço'}
                  </span>
                </span>
                <Plate value={vehicle.licensePlate} />
                <span className="rows__days">
                  {plural(daysSince(vehicle.createdAt), 'dia', 'dias')}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
