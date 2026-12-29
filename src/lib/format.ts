import type { Vehicle } from './types';

const money = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  maximumFractionDigits: 0,
});
const integer = new Intl.NumberFormat('pt-BR');
const shortDate = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
});

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

export const formatMoney = (value: number) => money.format(value);
export const formatNumber = (value: number) => integer.format(value);
export const formatDate = (date: string) =>
  shortDate.format(new Date(date)).replaceAll('.', '').replaceAll(' de ', ' ');

export const plural = (count: number, one: string, many: string) =>
  `${formatNumber(count)} ${count === 1 ? one : many}`;

export function timeAgo(date: string, now = Date.now()): string {
  const elapsed = now - Date.parse(date);
  if (elapsed < HOUR) return 'agora há pouco';
  if (elapsed < DAY) return `há ${Math.floor(elapsed / HOUR)} h`;
  return `há ${plural(Math.floor(elapsed / DAY), 'dia', 'dias')}`;
}

export const daysSince = (date: string, now = Date.now()) =>
  Math.max(0, Math.floor((now - Date.parse(date)) / DAY));

export const vehicleName = ({
  brand,
  model,
}: Pick<Vehicle, 'brand' | 'model'>) => `${brand} ${model}`;

/** "ABC1234" (cinza) ou "ABC1D23" (Mercosul). */
export function parsePlate(plate: string) {
  const isMercosul = /^[A-Z]{3}\d[A-Z]\d{2}$/.test(plate);
  return {
    isMercosul,
    text: isMercosul ? plate : `${plate.slice(0, 3)}·${plate.slice(3)}`,
  };
}
