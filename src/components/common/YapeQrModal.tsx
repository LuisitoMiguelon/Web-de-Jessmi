import { X } from 'lucide-react';

interface Props {
  open: boolean;
  onClose: () => void;
}

export function YapeQrModal({ open, onClose }: Props) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-xl border border-jessmi-border"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-base font-bold text-jessmi-black">Yape Ferretería JESSMI</h3>
            <p className="text-xs text-jessmi-textGray">981 392 826 • Luis T.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-jessmi-surface text-jessmi-textGray"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="bg-jessmi-surface border border-jessmi-border rounded-xl p-3 flex justify-center">
          <img src="/yape-qr.png" alt="QR Yape JESSMI" className="w-60 h-60 object-contain rounded-lg" />
        </div>
      </div>
    </div>
  );
}
