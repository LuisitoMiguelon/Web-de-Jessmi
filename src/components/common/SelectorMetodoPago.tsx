import type { MetodoPago } from '../../types';

interface Props {
  value: MetodoPago;
  onChange: (m: MetodoPago) => void;
}

const OPCIONES: Array<{ key: MetodoPago; label: string }> = [
  { key: 'YAPE_PLIN', label: 'Yape / Plin / Depósito' },
  { key: 'ALMACEN', label: 'Pago en Almacén' },
  { key: 'PAGADO_LUIS', label: 'Pagado a Luis' },
];

export function SelectorMetodoPago({ value, onChange }: Props) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
      {OPCIONES.map((op) => {
        const selected = value === op.key;
        return (
          <button
            key={op.key}
            type="button"
            onClick={() => onChange(op.key)}
            className={`px-3 py-2.5 rounded-lg text-xs font-semibold border transition text-center whitespace-nowrap ${
              selected
                ? 'bg-jessmi-yellowLight border-jessmi-yellowDark text-jessmi-black font-bold'
                : 'bg-jessmi-surface border-jessmi-border text-jessmi-textGray hover:border-gray-300'
            }`}
          >
            {op.label}
          </button>
        );
      })}
    </div>
  );
}
