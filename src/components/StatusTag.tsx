import type { VehicleStatus } from '../lib/types';

const LABELS: Record<VehicleStatus, string> = {
  stock: 'No pátio',
  advertised: 'Anunciado',
  sold: 'Vendido',
};

export function StatusTag({ status }: { status: VehicleStatus }) {
  return <span className={`status status--${status}`}>{LABELS[status]}</span>;
}
