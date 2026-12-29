import { parsePlate } from '../lib/format';

/** Placa do veículo no desenho real: Mercosul ou a cinza antiga. */
export function Plate({
  value,
  large = false,
}: {
  value: string | null;
  large?: boolean;
}) {
  const size = large ? ' plate--large' : '';
  if (!value)
    return <span className={`plate plate--none${size}`}>Sem placa</span>;
  const { isMercosul, text } = parsePlate(value);
  return (
    <span
      className={`plate ${isMercosul ? 'plate--mercosul' : 'plate--old'}${size}`}
      aria-label={`Placa ${value}`}
    >
      {isMercosul && <span className="plate__strip">Brasil</span>}
      <span className="plate__text">{text}</span>
    </span>
  );
}
