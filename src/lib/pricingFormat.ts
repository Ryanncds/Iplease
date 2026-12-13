/**
 * Formatadores pt-BR centralizados para o sistema de precificação iPlease®.
 * Nenhum componente deve formatar valores monetários manualmente.
 */

export function formatBRL(value: number): string {
  const isWhole = Math.abs(value - Math.round(value)) < 0.005;
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: isWhole ? 0 : 2,
    maximumFractionDigits: isWhole ? 0 : 2,
  }).format(value);
}

export function formatBRLCents(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function calcInstallmentValue(totalCard: number, installments = 18): number {
  return Math.round((totalCard / installments) * 100) / 100;
}

export function formatInstallment(totalCard: number, installments = 18): string {
  const perMonth = calcInstallmentValue(totalCard, installments);
  return `${installments}x de ${formatBRLCents(perMonth)}`;
}

export function formatDeltaBRL(delta: number): string {
  if (delta === 0) return 'Incluso';
  const prefix = delta > 0 ? '+' : '-';
  return `${prefix}${formatBRL(Math.abs(delta))}`;
}

export function formatRangeBRL(min: number, max: number): string {
  if (min === max) return formatBRL(min);
  return `${formatBRL(min)} a ${formatBRL(max)}`;
}
