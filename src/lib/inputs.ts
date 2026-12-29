/** Separador de milhar brasileiro para campos InputNumber de valor inteiro. */
export const thousands = {
  formatter: (value: number | string | undefined) =>
    String(value ?? '').replace(/\B(?=(\d{3})+(?!\d))/g, '.'),
  parser: (text: string | undefined) => {
    const digits = (text ?? '').replace(/\D/g, '');
    return (digits ? Number(digits) : '') as number;
  },
};
