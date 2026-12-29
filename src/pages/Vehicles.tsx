import { PlusOutlined, SearchOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { Button, Input, Pagination, Select } from 'antd';
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Empty, Loaded, PageHeader } from '../components/Page';
import { Photo } from '../components/Photo';
import { Plate } from '../components/Plate';
import { StatusTag } from '../components/StatusTag';
import { formatMoney, formatNumber, vehicleName } from '../lib/format';
import { queries } from '../lib/queries';
import type { StatusCounts, Vehicle, VehicleStatus } from '../lib/types';

const TABS: { key: keyof StatusCounts; label: string }[] = [
  { key: 'all', label: 'Todos' },
  { key: 'stock', label: 'No pátio' },
  { key: 'advertised', label: 'Anunciados' },
  { key: 'sold', label: 'Vendidos' },
];

const SORTS = [
  { value: 'recent', label: 'Cadastrados por último' },
  { value: 'price_asc', label: 'Menor preço' },
  { value: 'price_desc', label: 'Maior preço' },
  { value: 'kilometers', label: 'Menor quilometragem' },
  { value: 'year', label: 'Mais novos' },
];

/** Filtros na URL: voltar de um veículo mantém a lista como estava. */
export function Vehicles() {
  const [params, setParams] = useSearchParams();
  const status = TABS.find(({ key }) => key === params.get('status'))?.key;
  const search = params.get('busca') ?? '';
  const sort =
    SORTS.find(({ value }) => value === params.get('ordem'))?.value ?? 'recent';
  const page = Math.max(1, Math.trunc(Number(params.get('pagina'))) || 1);

  const setParam = (name: string, value: string | null) =>
    setParams(
      (current) => {
        if (value) current.set(name, value);
        else current.delete(name);
        if (name !== 'pagina') current.delete('pagina');
        return current;
      },
      { replace: name === 'busca' },
    );

  const [typed, setTyped] = useState(search);
  const [applied, setApplied] = useState(search);
  if (search !== applied) {
    // A busca mudou por fora do campo: "Limpar filtros" ou voltar no navegador.
    setApplied(search);
    if (typed.trim() !== search) setTyped(search);
  }
  useEffect(() => {
    if (typed.trim() === search) return;
    const timer = setTimeout(() => setParam('busca', typed.trim()), 300);
    return () => clearTimeout(timer);
  });

  const vehicles = useQuery(
    queries.vehicles({
      status: status === 'all' ? undefined : (status as VehicleStatus),
      search: search || undefined,
      sort,
      page,
    }),
  );
  const counts = vehicles.data?.counts;

  return (
    <>
      <PageHeader
        title="Veículos"
        actions={
          <Link to="/veiculos/novo">
            <Button type="primary" icon={<PlusOutlined />}>
              Cadastrar veículo
            </Button>
          </Link>
        }
      />
      <div className="filters">
        <div className="tabs" role="group" aria-label="Situação">
          {TABS.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              aria-pressed={(status ?? 'all') === key}
              onClick={() => setParam('status', key === 'all' ? null : key)}
            >
              {label} <span>{counts?.[key] ?? ''}</span>
            </button>
          ))}
        </div>
        <Input
          allowClear
          prefix={<SearchOutlined />}
          placeholder="Marca, modelo, cor, ano ou placa"
          aria-label="Buscar veículo"
          maxLength={60}
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
        />
        <Select
          aria-label="Ordenar"
          value={sort}
          options={SORTS}
          onChange={(value) => setParam('ordem', value)}
        />
      </div>
      <Loaded query={vehicles}>
        {({ items, total, limit }) =>
          items.length === 0 ? (
            <Empty
              title={
                counts?.all || search
                  ? 'Nenhum veículo encontrado'
                  : 'O pátio está vazio'
              }
              action={
                (search || status) && (
                  <Button onClick={() => setParams({})}>Limpar filtros</Button>
                )
              }
            >
              {counts?.all || search
                ? 'Tente outra palavra ou outra situação.'
                : 'Cadastre o primeiro veículo para começar.'}
            </Empty>
          ) : (
            <>
              <div className="vehicle-grid">
                {items.map((vehicle) => (
                  <VehicleCard key={vehicle.id} vehicle={vehicle} />
                ))}
              </div>
              <Pagination
                align="center"
                hideOnSinglePage
                showSizeChanger={false}
                current={page}
                total={total}
                pageSize={limit}
                onChange={(value) => setParam('pagina', String(value))}
              />
            </>
          )
        }
      </Loaded>
    </>
  );
}

function VehicleCard({ vehicle }: { vehicle: Vehicle }) {
  const specs = [
    vehicle.year,
    vehicle.kilometers !== null && `${formatNumber(vehicle.kilometers)} km`,
    vehicle.transmission,
  ].filter(Boolean);
  return (
    <Link
      to={`/veiculos/${vehicle.id}`}
      className={`vehicle-card vehicle-card--${vehicle.status}`}
    >
      <div className="vehicle-card__photo">
        <Photo image={vehicle.images[0]} />
        <StatusTag status={vehicle.status} />
      </div>
      <div className="vehicle-card__body">
        <h2>{vehicleName(vehicle)}</h2>
        <p>{vehicle.trim ?? '\u00a0'}</p>
        <ul>
          {specs.map((spec) => (
            <li key={spec as string}>{spec}</li>
          ))}
        </ul>
        <footer>
          {vehicle.price ? (
            <strong>{formatMoney(vehicle.price)}</strong>
          ) : (
            <span className="no-price">Sem preço</span>
          )}
          <Plate value={vehicle.licensePlate} />
        </footer>
      </div>
    </Link>
  );
}
