import { ArrowLeftOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import {
  App,
  AutoComplete,
  Button,
  Checkbox,
  Form,
  Input,
  InputNumber,
  Segmented,
  Select,
} from 'antd';
import { useEffect, useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Loaded, PageHeader } from '../components/Page';
import { PhotoUploader } from '../components/PhotoUploader';
import { api } from '../lib/api';
import { vehicleName } from '../lib/format';
import { thousands } from '../lib/inputs';
import { queries, useAction } from '../lib/queries';
import type { Catalog, Vehicle, VehicleInput } from '../lib/types';

const SECTIONS = [
  { id: 'fotos', label: 'Fotos' },
  { id: 'identificacao', label: 'Identificação' },
  { id: 'mecanica', label: 'Mecânica' },
  { id: 'medidas', label: 'Medidas' },
  { id: 'opcionais', label: 'Opcionais' },
];

const BRANDS = [
  'Audi',
  'BMW',
  'BYD',
  'Chevrolet',
  'Citroën',
  'Fiat',
  'Ford',
  'GWM',
  'Honda',
  'Hyundai',
  'Jeep',
  'Kia',
  'Land Rover',
  'Mercedes-Benz',
  'Mitsubishi',
  'Nissan',
  'Peugeot',
  'Renault',
  'Toyota',
  'Volkswagen',
  'Volvo',
].map((value) => ({ value }));

const MAX_YEAR = new Date().getFullYear() + 1;

const FIELDS = [
  'brand',
  'model',
  'trim',
  'year',
  'licensePlate',
  'color',
  'bodyType',
  'condition',
  'singleOwner',
  'price',
  'kilometers',
  'doors',
  'passengers',
  'fuelType',
  'fuelCapacity',
  'steering',
  'transmission',
  'traction',
  'gears',
  'valvesPerCylinder',
  'height',
  'width',
  'length',
  'wheelbase',
  'features',
  'images',
] as const satisfies (keyof VehicleInput)[];

export function VehicleForm() {
  const { id } = useParams();
  const catalog = useQuery(queries.catalog());
  const vehicle = useQuery({ ...queries.vehicle(id ?? ''), enabled: !!id });
  return (
    <>
      <Link to={id ? `/veiculos/${id}` : '/veiculos'} className="back">
        <ArrowLeftOutlined /> {id ? 'Voltar ao veículo' : 'Veículos'}
      </Link>
      <Loaded query={catalog}>
        {(options) =>
          id ? (
            <Loaded query={vehicle}>
              {(data) => (
                <Editor key={data.id} catalog={options} vehicle={data} />
              )}
            </Loaded>
          ) : (
            <Editor key="new" catalog={options} />
          )
        }
      </Loaded>
    </>
  );
}

function Editor({ catalog, vehicle }: { catalog: Catalog; vehicle?: Vehicle }) {
  const navigate = useNavigate();
  const { message } = App.useApp();
  const [form] = Form.useForm<VehicleInput>();
  const [uploading, setUploading] = useState(false);
  const [dirty, setDirty] = useState(false);

  const save = useAction(
    (values: VehicleInput) => {
      // Campo limpo chega como undefined, que a API entende como "não mexa".
      const data = Object.fromEntries(
        FIELDS.map((field) => [field, values[field] ?? null]),
      ) as unknown as VehicleInput;
      return vehicle
        ? api.vehicles.update(vehicle.id, data)
        : api.vehicles.create(data);
    },
    {
      success: vehicle ? 'Alterações salvas.' : 'Veículo cadastrado.',
      onSuccess: ({ id }) => navigate(`/veiculos/${id}`, { replace: true }),
    },
  );

  useEffect(() => {
    if (!dirty || save.isSuccess) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty, save.isSuccess]);

  const select = (name: keyof Catalog['options'], label: string) => (
    <Form.Item name={name} label={label}>
      <Select
        allowClear
        placeholder="Escolha"
        options={catalog.options[name].map((value) => ({
          value,
          label: value,
        }))}
      />
    </Form.Item>
  );
  const number = (
    name: keyof VehicleInput,
    label: string,
    max: number,
    unit?: string,
  ) => (
    <Form.Item name={name} label={label}>
      <InputNumber
        {...thousands}
        min={name === 'kilometers' ? 0 : 1}
        max={max}
        precision={0}
        controls={false}
        suffix={unit}
      />
    </Form.Item>
  );

  return (
    <>
      <PageHeader
        title={vehicle ? `Editar ${vehicleName(vehicle)}` : 'Cadastrar veículo'}
        description={
          vehicle?.status === 'advertised'
            ? 'Este veículo está anunciado: ao salvar, o anúncio também muda.'
            : 'Marca, modelo e ano bastam para salvar. O resto pode vir depois.'
        }
      />
      <div className="editor">
        <nav className="editor__index" aria-label="Seções do cadastro">
          {SECTIONS.map(({ id, label }) => (
            <a key={id} href={`#${id}`}>
              {label}
            </a>
          ))}
        </nav>
        <Form
          form={form}
          layout="vertical"
          requiredMark={(label, { required }) => (
            <>
              {label}
              {required && <span className="required">obrigatório</span>}
            </>
          )}
          initialValues={
            vehicle ?? {
              condition: 'Usado',
              singleOwner: false,
              features: [],
              images: [],
            }
          }
          scrollToFirstError={{ behavior: 'smooth', block: 'center' }}
          onValuesChange={() => setDirty(true)}
          onFinish={save.mutate}
          onFinishFailed={() =>
            void message.error('Revise os campos destacados.')
          }
        >
          <Section
            id="fotos"
            description="A capa é a primeira foto que o comprador vê. Para anunciar, envie ao menos 2."
          >
            <Form.Item name="images" noStyle>
              <PhotoUploader onUploading={setUploading} />
            </Form.Item>
          </Section>

          <Section id="identificacao">
            <div className="fields">
              <Form.Item
                name="brand"
                label="Marca"
                rules={[
                  {
                    required: true,
                    whitespace: true,
                    message: 'Informe a marca.',
                  },
                ]}
              >
                <AutoComplete
                  options={BRANDS}
                  maxLength={30}
                  placeholder="Ex.: Chevrolet"
                  showSearch={{
                    filterOption: (text, option) =>
                      !!option?.value
                        .toLowerCase()
                        .includes(text.toLowerCase()),
                  }}
                />
              </Form.Item>
              <Form.Item
                name="model"
                label="Modelo"
                rules={[
                  {
                    required: true,
                    whitespace: true,
                    message: 'Informe o modelo.',
                  },
                ]}
              >
                <Input maxLength={40} placeholder="Ex.: Onix" />
              </Form.Item>
              <Form.Item name="trim" label="Versão">
                <Input maxLength={60} placeholder="Ex.: LT 1.0 Turbo" />
              </Form.Item>
              <Form.Item
                name="year"
                label="Ano"
                rules={[{ required: true, message: 'Informe o ano.' }]}
              >
                <InputNumber
                  min={1900}
                  max={MAX_YEAR}
                  precision={0}
                  controls={false}
                  placeholder="Ex.: 2022"
                />
              </Form.Item>
              <Form.Item
                name="licensePlate"
                label="Placa"
                normalize={(value: string) =>
                  value
                    .replace(/[^a-z0-9]/gi, '')
                    .toUpperCase()
                    .slice(0, 7)
                }
                rules={[
                  {
                    pattern: /^[A-Z]{3}\d[A-Z0-9]\d{2}$/,
                    message: 'Use ABC1234 ou ABC1D23.',
                  },
                ]}
              >
                <Input placeholder="Ex.: ABC1D23" />
              </Form.Item>
              <Form.Item name="color" label="Cor">
                <Input maxLength={20} placeholder="Ex.: Prata" />
              </Form.Item>
              <Form.Item name="price" label="Preço">
                <InputNumber
                  {...thousands}
                  prefix="R$"
                  min={1}
                  max={99_999_999}
                  precision={0}
                  controls={false}
                />
              </Form.Item>
              {number('kilometers', 'Quilometragem', 2_000_000, 'km')}
              {select('bodyType', 'Carroceria')}
              <Form.Item name="condition" label="Condição">
                <Segmented block options={catalog.options.condition} />
              </Form.Item>
              <Form.Item name="singleOwner" label="Único dono">
                <Segmented
                  block
                  options={[
                    { value: true, label: 'Sim' },
                    { value: false, label: 'Não' },
                  ]}
                />
              </Form.Item>
            </div>
          </Section>

          <Section id="mecanica">
            <div className="fields">
              {select('fuelType', 'Combustível')}
              {number('fuelCapacity', 'Tanque', 1000, 'L')}
              {select('transmission', 'Câmbio')}
              {number('gears', 'Marchas', 20)}
              {select('steering', 'Direção')}
              {select('traction', 'Tração')}
              {number('valvesPerCylinder', 'Válvulas por cilindro', 10)}
            </div>
          </Section>

          <Section id="medidas">
            <div className="fields">
              {number('doors', 'Portas', 6)}
              {number('passengers', 'Passageiros', 60)}
              {number('length', 'Comprimento', 20_000, 'mm')}
              {number('width', 'Largura', 20_000, 'mm')}
              {number('height', 'Altura', 20_000, 'mm')}
              {number('wheelbase', 'Entre-eixos', 20_000, 'mm')}
            </div>
          </Section>

          <Section id="opcionais" description="Marque o que o veículo tem.">
            <Form.Item name="features" noStyle>
              <Checkbox.Group className="feature-picker">
                {catalog.featureGroups.map(({ label, features }) => (
                  <fieldset key={label}>
                    <legend>{label}</legend>
                    {features.map((feature) => (
                      <Checkbox key={feature.key} value={feature.key}>
                        {feature.label}
                      </Checkbox>
                    ))}
                  </fieldset>
                ))}
              </Checkbox.Group>
            </Form.Item>
          </Section>

          <div className="editor__save">
            <Button onClick={() => navigate(-1)}>Cancelar</Button>
            <Button
              type="primary"
              htmlType="submit"
              disabled={uploading}
              loading={save.isPending}
            >
              {vehicle ? 'Salvar alterações' : 'Cadastrar veículo'}
            </Button>
          </div>
        </Form>
      </div>
    </>
  );
}

function Section({
  id,
  description,
  children,
}: {
  id: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="editor__section">
      <h2>{SECTIONS.find((section) => section.id === id)?.label}</h2>
      {description && <p>{description}</p>}
      {children}
    </section>
  );
}
