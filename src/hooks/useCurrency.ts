export function formatBRL(value: number | string): string {
  const num = typeof value === 'string' ? parseFloat(value) : value;
  if (isNaN(num)) return 'R$ 0,00';
  return num.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

// Converte string mascarada "R$ 1.234,56" → 1234.56
export function parseBRL(masked: string): number {
  const clean = masked.replace(/[R$\s.]/g, '').replace(',', '.');
  return parseFloat(clean) || 0;
}

// Mascara enquanto digita: "1234" → "R$ 12,34"
export function maskBRL(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  const num = parseInt(digits, 10) / 100;
  return num.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}
