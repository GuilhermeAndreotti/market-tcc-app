import {
  ArrowLeftOutlined,
  DeleteOutlined,
  EditOutlined,
} from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { Alert, App, Button } from 'antd';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useSession } from '../auth/session';
import { ListingDrawer } from '../components/ListingDrawer';
import { Loaded } from '../components/Page';
import { Photo } from '../components/Photo';
import { Plate } from '../components/Plate';
import { QuestionCard } from '../components/QuestionCard';
import { StatusTag } from '../components/StatusTag';
import { api } from '../lib/api';
import {
  daysSince,
  formatDate,
  formatMoney,
  formatNumber,
  plural,
  vehicleName,
} from '../lib/format';
import { queries, useAction } from '../lib/queries';
import type { Vehicle } from '../lib/types';

export function VehicleDetail() {
  const { id = '' } = useParams();
  const vehicle = useQuery(queries.vehicle(id));
  return (
    <>
      <Link to="/veiculos" className="back">
        <ArrowLeftOutlined /> Veículos
      </Link>
      <Loaded query={vehicle}>
        {(data) => <Detail key={data.id} vehicle={data} />}
      </Loaded>
    </>
  );
}

function Detail({ vehicle }: { vehicle: Vehicle }) {
  const { canIntegrate } = useSession();
  const { modal } = App.useApp();
  const navigate = useNavigate();
  const isAdvertised = vehicle.status === 'advertised';
  // Mexer num veículo anunciado mexe no anúncio, e isso exige permissão.
  const locked = isAdvertised && !canIntegrate;

  const sell = useAction(() => api.vehicles.sell(vehicle.id), {
    success: 'Venda registrada.',
  });
  const undoSale = useAction(() => api.vehicles.undoSale(vehicle.id), {
    success: 'Veículo de volta ao pátio.',
  });
  const remove = useAction(() => api.vehicles.remove(vehicle.id), {
    success: 'Veículo excluído.',
    removes: queries.vehicle(vehicle.id).queryKey,
    onSuccess: () => navigate('/veiculos', { replace: true }),
  });

  const confirmSale = () =>
    modal.confirm({
      title: 'Marcar como vendido?',
      content: isAdvertised
        ? 'O anúncio no Mercado Livre será encerrado.'
        : 'O veículo sai do estoque. Você pode desfazer depois.',
      okText: 'Marcar como vendido',
      cancelText: 'Cancelar',
      onOk: () => sell.mutateAsync().catch(() => undefined),
    });
  const confirmRemoval = () =>
    modal.confirm({
      title: `Excluir ${vehicleName(vehicle)}?`,
      content: isAdvertised
        ? 'O cadastro e as fotos serão apagados e o anúncio, encerrado. Não dá para desfazer.'
        : 'O cadastro e as fotos serão apagados. Não dá para desfazer.',
      okText: 'Excluir veículo',
      okButtonProps: { danger: true },
      cancelText: 'Cancelar',
      onOk: () => remove.mutateAsync().catch(() => undefined),
    });

  return (
    <div className="detail">
      <Gallery vehicle={vehicle} />

      <section className="detail__summary">
        <div className="detail__tags">
          <StatusTag status={vehicle.status} />
          <span>
            {vehicle.soldAt
              ? `em ${formatDate(vehicle.soldAt)}`
              : `há ${plural(daysSince(vehicle.createdAt), 'dia', 'dias')} no pátio`}
          </span>
        </div>
        <h1>{vehicleName(vehicle)}</h1>
        <p>{[vehicle.trim, vehicle.year].filter(Boolean).join(', ')}</p>
        <strong className="detail__price">
          {vehicle.price ? formatMoney(vehicle.price) : 'Sem preço'}
        </strong>
        <Plate value={vehicle.licensePlate} large />
        <div className="detail__actions">
          {vehicle.status === 'sold' ? (
            <Button
              loading={undoSale.isPending}
              onClick={() => undoSale.mutate()}
            >
              Desfazer venda
            </Button>
          ) : (
            <Button type="primary" disabled={locked} onClick={confirmSale}>
              Marcar como vendido
            </Button>
          )}
          <Button
            icon={<EditOutlined />}
            disabled={locked}
            onClick={() => navigate(`/veiculos/${vehicle.id}/editar`)}
          >
            Editar
          </Button>
          <Button
            danger
            icon={<DeleteOutlined />}
            disabled={locked}
            onClick={confirmRemoval}
            aria-label="Excluir"
            title="Excluir"
          />
        </div>
        {locked && (
          <p className="detail__locked">
            Este veículo está anunciado. Só quem tem permissão para o Mercado
            Livre pode alterá-lo.
          </p>
        )}
        {vehicle.status !== 'sold' && <ListingPanel vehicle={vehicle} />}
      </section>

      <Specs vehicle={vehicle} />
      {isAdvertised && canIntegrate && <Questions vehicleId={vehicle.id} />}
    </div>
  );
}

function Gallery({ vehicle }: { vehicle: Vehicle }) {
  const [selected, setSelected] = useState(0);
  const { images } = vehicle;
  const index = Math.min(selected, Math.max(0, images.length - 1));
  return (
    <section className="gallery" aria-label="Fotos">
      <Photo image={images[index]} alt={vehicleName(vehicle)} />
      {images.length > 1 && (
        <div className="gallery__thumbs">
          {images.map((image, position) => (
            <button
              key={image}
              type="button"
              aria-label={`Foto ${position + 1}`}
              aria-pressed={position === index}
              onClick={() => setSelected(position)}
            >
              <Photo image={image} />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

function ListingPanel({ vehicle }: { vehicle: Vehicle }) {
  const { canIntegrate } = useSession();
  const { modal } = App.useApp();
  const [editing, setEditing] = useState(false);
  const { listing } = vehicle;
  const active = listing?.status === 'active';
  const close = useAction(() => api.vehicles.closeListing(vehicle.id), {
    success: 'Anúncio encerrado.',
  });

  const confirmClose = () =>
    modal.confirm({
      title: 'Encerrar o anúncio?',
      content:
        'Ele sai do Mercado Livre. O veículo continua no pátio e o texto fica salvo.',
      okText: 'Encerrar anúncio',
      cancelText: 'Cancelar',
      onOk: () => close.mutateAsync().catch(() => undefined),
    });

  return (
    <div className="listing-panel">
      <h2>Mercado Livre</h2>
      {active ? (
        <>
          <p className="listing-panel__title">{listing.title}</p>
          <p>
            {listing.publishedAt &&
              `No ar desde ${formatDate(listing.publishedAt)}`}
            {listing.permalink ? (
              <>
                {', '}
                <a href={listing.permalink} target="_blank" rel="noreferrer">
                  ver anúncio
                </a>
              </>
            ) : (
              listing.itemId?.startsWith('MOCK') && ' (simulado)'
            )}
          </p>
        </>
      ) : (
        <p>
          {listing?.status === 'draft'
            ? 'O rascunho está salvo e ainda não foi publicado.'
            : listing
              ? 'O anúncio foi encerrado. Você pode publicar de novo.'
              : 'Este veículo ainda não foi anunciado.'}
        </p>
      )}
      {listing?.lastError && (
        <Alert
          type="error"
          showIcon
          title="O anúncio não foi atualizado"
          description={`${listing.lastError} Salve o anúncio de novo para repetir.`}
        />
      )}
      {canIntegrate && (
        <div className="listing-panel__actions">
          <Button className="button-ml" onClick={() => setEditing(true)}>
            {active
              ? 'Editar anúncio'
              : listing
                ? 'Continuar anúncio'
                : 'Anunciar'}
          </Button>
          {active && (
            <Button type="text" onClick={confirmClose}>
              Encerrar
            </Button>
          )}
        </div>
      )}
      <ListingDrawer
        vehicle={vehicle}
        open={editing}
        onClose={() => setEditing(false)}
      />
    </div>
  );
}

function Specs({ vehicle }: { vehicle: Vehicle }) {
  const { data: catalog } = useQuery(queries.catalog());
  const withUnit = (value: number | null, unit: string) =>
    value === null ? null : `${formatNumber(value)} ${unit}`;
  const specs: [label: string, value: string | number | null][] = [
    ['Quilometragem', withUnit(vehicle.kilometers, 'km')],
    ['Condição', vehicle.condition],
    ['Único dono', vehicle.singleOwner ? 'Sim' : 'Não'],
    ['Cor', vehicle.color],
    ['Carroceria', vehicle.bodyType],
    ['Portas', vehicle.doors],
    ['Passageiros', vehicle.passengers],
    ['Combustível', vehicle.fuelType],
    ['Tanque', withUnit(vehicle.fuelCapacity, 'L')],
    ['Câmbio', vehicle.transmission],
    ['Marchas', vehicle.gears],
    ['Direção', vehicle.steering],
    ['Tração', vehicle.traction],
    ['Válvulas por cilindro', vehicle.valvesPerCylinder],
    ['Comprimento', withUnit(vehicle.length, 'mm')],
    ['Largura', withUnit(vehicle.width, 'mm')],
    ['Altura', withUnit(vehicle.height, 'mm')],
    ['Entre-eixos', withUnit(vehicle.wheelbase, 'mm')],
  ];
  const groups = catalog?.featureGroups
    .map(({ label, features }) => ({
      label,
      features: features.filter(({ key }) => vehicle.features.includes(key)),
    }))
    .filter(({ features }) => features.length > 0);

  return (
    <section className="detail__specs">
      <h2>Ficha técnica</h2>
      <dl>
        {specs
          .filter(([, value]) => value !== null)
          .map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
      </dl>
      {!!groups?.length && (
        <>
          <h2>Opcionais</h2>
          <div className="feature-list">
            {groups.map(({ label, features }) => (
              <div key={label}>
                <h3>{label}</h3>
                <ul>
                  {features.map((feature) => (
                    <li key={feature.key}>{feature.label}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

function Questions({ vehicleId }: { vehicleId: string }) {
  const questions = useQuery(queries.questions(vehicleId));
  return (
    <section className="detail__questions">
      <h2>Perguntas</h2>
      <Loaded query={questions}>
        {(list) =>
          list.length ? (
            list.map((question) => (
              <QuestionCard key={question.id} question={question} />
            ))
          ) : (
            <p className="card__note">Ninguém perguntou sobre este veículo.</p>
          )
        }
      </Loaded>
    </section>
  );
}
