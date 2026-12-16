import jsPDF from 'jspdf';
import type { GuiaModalData } from '../../components/common/GuiaPedidoModal';
import { formatQty } from '../formatters';
import { loadLogoDataUrl } from './logoHelper';

const LEFT = 40;
const RIGHT = 555;
const TABLE_TOP = 160;
const TABLE_BOTTOM = 710;
const MAX_ITEMS_PER_PAGE = 20;

export async function generarPdfGuia(pedido: GuiaModalData): Promise<void> {
  const logoData = await loadLogoDataUrl();
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });

  const items = pedido.items || [];
  const pages: Array<typeof items> = [];
  if (items.length === 0) {
    pages.push([]);
  } else {
    for (let i = 0; i < items.length; i += MAX_ITEMS_PER_PAGE) {
      pages.push(items.slice(i, i + MAX_ITEMS_PER_PAGE));
    }
  }

  // Extraer dd/mm/aa desde fecha legible o usar fecha actual
  const match = pedido.fecha.match(/(\d{2})\/(\d{2})\/(\d{4})/);
  const now = new Date();
  const dia = match ? match[1] : String(now.getDate()).padStart(2, '0');
  const mes = match ? match[2] : String(now.getMonth() + 1).padStart(2, '0');
  const anio = match ? match[3].slice(-2) : String(now.getFullYear()).slice(-2);

  pages.forEach((pageItems, idx) => {
    if (idx > 0) doc.addPage();
    const isLast = idx === pages.length - 1;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(20, 20, 20);
    doc.text('FERRETERÍA JESSMI', LEFT, 52);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.text('Av. Los Regadores Mz B Lt 13 Sub Lt 8 Urb. Zárate Industrial SJL', LEFT, 68);
    doc.text('PEDIDOS: Telfs.: 931 837 211 / 981 392 826', LEFT, 82);

    // Recuadro N° Pedido
    doc.setDrawColor(30, 58, 138);
    doc.setLineWidth(1.5);
    doc.roundedRect(390, 35, 165, 30, 6, 6);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(185, 28, 28);
    doc.text(`N° ${pedido.codigo}`, 408, 55);

    // Cajitas DÍA | MES | AÑO
    doc.setTextColor(20, 20, 20);
    doc.rect(390, 72, 165, 30);
    doc.line(445, 72, 445, 102);
    doc.line(500, 72, 500, 102);
    doc.setDrawColor(180, 195, 220);
    doc.setLineWidth(0.8);
    doc.line(390, 84, 555, 84);
    doc.setFontSize(7.5);
    doc.text('DÍA', 408, 81);
    doc.text('MES', 463, 81);
    doc.text('AÑO', 518, 81);
    doc.setFontSize(11);
    doc.text(dia, 408, 97);
    doc.text(mes, 463, 97);
    doc.text(anio, 518, 97);

    // Señor(es) y Dirección
    doc.setFontSize(9.5);
    doc.text('Señor(es):', LEFT, 122);
    doc.setFont('helvetica', 'normal');
    doc.text(pedido.cliente_nombre, 105, 122);
    doc.line(105, 125, RIGHT, 125);

    doc.setFont('helvetica', 'bold');
    doc.text('Dirección:', LEFT, 142);
    doc.setFont('helvetica', 'normal');
    doc.text(pedido.direccion_entrega?.trim() || '-', 105, 142);
    doc.line(105, 145, RIGHT, 145);

    // Cabecera tabla
    doc.setFillColor(30, 58, 138);
    doc.rect(LEFT, TABLE_TOP, RIGHT - LEFT, 24, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(255, 255, 255);
    doc.text('CANT.', 54, TABLE_TOP + 16);
    doc.text('DESCRIPCIÓN', 112, TABLE_TOP + 16);
    doc.text('P. UNIT.', 415, TABLE_TOP + 16);
    doc.text('IMPORTE', 492, TABLE_TOP + 16);

    // Bordes tabla
    doc.setDrawColor(30, 58, 138);
    doc.setLineWidth(1.5);
    doc.rect(LEFT, TABLE_TOP, RIGHT - LEFT, TABLE_BOTTOM - TABLE_TOP);
    doc.setDrawColor(180, 195, 220);
    doc.setLineWidth(0.8);
    doc.line(100, TABLE_TOP, 100, TABLE_BOTTOM);
    doc.line(405, TABLE_TOP, 405, TABLE_BOTTOM);
    doc.line(480, TABLE_TOP, 480, TABLE_BOTTOM);

    // Marca de agua
    if (logoData) {
      doc.saveGraphicsState();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      doc.setGState(new (doc as any).GState({ opacity: 0.14 }));
      const wmSize = 210;
      const cx = (LEFT + RIGHT) / 2;
      const cy = (TABLE_TOP + 24 + TABLE_BOTTOM) / 2;
      doc.addImage(logoData, 'PNG', cx - wmSize / 2, cy - wmSize / 2, wmSize, wmSize);
      doc.restoreGraphicsState();
    }

    let y = TABLE_TOP + 44;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(20, 20, 20);
    pageItems.forEach((it) => {
      const sub = it.subtotal ?? Number(it.cantidad) * Number(it.precio_unitario);
      const desc = it.descripcion.length > 48 ? `${it.descripcion.slice(0, 45)}...` : it.descripcion;
      doc.text(formatQty(it.cantidad), 52, y);
      doc.text(desc, 110, y);
      doc.text(`S/ ${Number(it.precio_unitario).toFixed(2)}`, 412, y);
      doc.text(`S/ ${Number(sub).toFixed(2)}`, 486, y);
      doc.setDrawColor(180, 195, 220);
      doc.line(LEFT, y + 7, RIGHT, y + 7);
      y += 24;
    });

    if (isLast) {
      doc.setDrawColor(30, 58, 138);
      doc.setLineWidth(1.5);
      doc.rect(390, 725, 165, 30);
      doc.line(460, 725, 460, 755);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.text('TOTAL', 404, 744);
      doc.text(`S/ ${Number(pedido.total_pedido).toFixed(2)}`, 470, 744);
    }

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(120, 120, 120);
    doc.text(`Página ${idx + 1} de ${pages.length}`, RIGHT, 822, { align: 'right' });
  });

  doc.save(`Guia_${pedido.codigo}.pdf`);
}
