import { describe, expect, it } from 'vitest';
import { parsePlate, plural, timeAgo } from './format';

describe('format', () => {
  it('distingue placa Mercosul da antiga', () => {
    expect(parsePlate('ABC1D23')).toEqual({
      isMercosul: true,
      text: 'ABC1D23',
    });
    expect(parsePlate('ABC1234')).toEqual({
      isMercosul: false,
      text: 'ABC·1234',
    });
  });

  it('descreve o tempo decorrido', () => {
    const now = Date.parse('2026-01-10T12:00:00Z');
    expect(timeAgo('2026-01-10T11:50:00Z', now)).toBe('agora há pouco');
    expect(timeAgo('2026-01-10T07:00:00Z', now)).toBe('há 5 h');
    expect(timeAgo('2026-01-09T11:00:00Z', now)).toBe('há 1 dia');
  });

  it('usa separador de milhar no plural', () => {
    expect(plural(1, 'veículo', 'veículos')).toBe('1 veículo');
    expect(plural(1200, 'veículo', 'veículos')).toBe('1.200 veículos');
  });
});
