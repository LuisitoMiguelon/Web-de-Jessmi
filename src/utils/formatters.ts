export function formatMoney(val: number | string | null | undefined): string {
  const num = Number(val || 0);
  return `S/ ${num.toFixed(2)}`;
}

export function formatQty(val: number | string): string {
  const n = Number(val || 0);
  return n % 1 === 0 ? String(Math.round(n)) : n.toFixed(2);
}

export function formatMetodoPago(raw?: string | null): string {
  switch (String(raw || '').toUpperCase()) {
    case 'YAPE_PLIN':
    case 'YAPE':
    case 'DEPOSITO':
    case 'TRANSFERENCIA':
      return 'Yape / Plin / Depósito';
    case 'ALMACEN':
      return 'Pago en Almacén';
    case 'PAGADO_LUIS':
    case 'EFECTIVO':
      return 'Pagado a Luis';
    default:
      return raw || '-';
  }
}

export function formatMetodosList(rawCsv?: string | null): string {
  if (!rawCsv) return '';
  const list = rawCsv
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => formatMetodoPago(s));
  return Array.from(new Set(list)).join(' + ');
}

export function todayIsoLima(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Lima',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

export function formatFechaPeru(iso?: string | null): string {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat('es-PE', {
    timeZone: 'America/Lima',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}
