import jsPDF from 'jspdf';
import type { Proforma } from '../../types';
import { formatFechaPeru, formatQty } from '../formatters';
import { loadLogoDataUrl } from './logoHelper';

const PAGE_W = 595;
const LEFT = 40;
const RIGHT = 555;
const TABLE_TOP = 205;
const TABLE_BOTTOM = 575;
const MAX_ITEMS_PER_PAGE = 16;

export async function generarPdfProforma(proforma: Proforma): Promise<void> {
  const logoData = await loadLogoDataUrl();
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });

  const items = proforma.items || [];
  const pages: Array<typeof items> = [];
  if (items.length === 0) {
    pages.push([]);
  } else {
    for (let i = 0; i < items.length; i += MAX_ITEMS_PER_PAGE) {
      pages.push(items.slice(i, i + MAX_ITEMS_PER_PAGE));
    }
  }

  let globalIdx = 1;
  const totalPages = pages.length;

  pages.forEach((pageItems, idx) => {
    if (idx > 0) doc.addPage();
    const isLast = idx === totalPages - 1;

    // Cabecera
    if (logoData) {
      doc.addImage(logoData, 'PNG', 40, 26, 72, 72);
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(30, 30, 30);
    doc.text('FERRETERÍA JESSMI', 124, 46);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.text('Av. Los Regadores Mz B Lt 13 Sub Lt 8 Urb. Zárate Industrial SJL', 124, 62);
    doc.text('Telf / WhatsApp: 981 392 826 / 931 837 211', 124, 75);
    doc.text('Horario: Lunes a Sábado 7:30 AM - 7:30 PM', 124, 88);

    // Recuadro PROFORMA
    doc.setDrawColor(30, 30, 30);
    doc.setLineWidth(1.2);
    doc.roundedRect(390, 28, 165, 68, 6, 6);
    doc.setFillColor(245, 245, 245);
    doc.rect(391, 29, 163, 28, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('PROFORMA', 472.5, 48, { align: 'center' });
    doc.setFontSize(11);
    doc.text(`N° ${proforma.numero}`, 472.5, 78, { align: 'center' });

    // Datos cliente + fecha
    doc.setLineWidth(0.8);
    doc.line(LEFT, 112, RIGHT, 112);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text('SEÑOR(ES)', LEFT, 134);
    doc.text('TELÉFONO', LEFT, 152);
    doc.text('FECHA EMISIÓN', 350, 134);

    doc.setFont('helvetica', 'normal');
    doc.text(`:  ${proforma.cliente_nombre}`, 110, 134);
    doc.text(`:  ${proforma.cliente_telefono || '-'}`, 110, 152);
    doc.text(`:  ${formatFechaPeru(proforma.fecha_creacion)}`, 432, 134);

    // Marca de agua centrada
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

    // Tabla
    doc.setFillColor(30, 30, 30);
    doc.rect(LEFT, TABLE_TOP, RIGHT - LEFT, 24, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(255, 255, 255);
    doc.text('ITEM', 50, TABLE_TOP + 15);
    doc.text('CANT.', 88, TABLE_TOP + 15);
    doc.text('DESCRIPCIÓN DE MATERIALES', 135, TABLE_TOP + 15);
    doc.text('P. UNIT.', 418, TABLE_TOP + 15);
    doc.text('TOTAL', 495, TABLE_TOP + 15);

    doc.setDrawColor(30, 30, 30);
    doc.setLineWidth(1);
    doc.rect(LEFT, TABLE_TOP, RIGHT - LEFT, TABLE_BOTTOM - TABLE_TOP);
    doc.line(78, TABLE_TOP, 78, TABLE_BOTTOM);
    doc.line(125, TABLE_TOP, 125, TABLE_BOTTOM);
    doc.line(405, TABLE_TOP, 405, TABLE_BOTTOM);
    doc.line(480, TABLE_TOP, 480, TABLE_BOTTOM);

    let y = TABLE_TOP + 40;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(20, 20, 20);

    pageItems.forEach((it) => {
      const sub = it.subtotal ?? Number(it.cantidad) * Number(it.precio_unitario);
      const desc = it.descripcion.length > 52 ? `${it.descripcion.slice(0, 49)}...` : it.descripcion;
      doc.text(String(globalIdx++).padStart(2, '0'), 54, y);
      doc.text(formatQty(it.cantidad), 92, y);
      doc.text(desc, 134, y);
      doc.text(`S/ ${Number(it.precio_unitario).toFixed(2)}`, 414, y);
      doc.text(`S/ ${Number(sub).toFixed(2)}`, 488, y);
      doc.setDrawColor(225, 225, 225);
      doc.setLineWidth(0.5);
      doc.line(LEFT, y + 6, RIGHT, y + 6);
      y += 22;
    });

    // Total SIN IGV (solo en la última página)
    if (isLast) {
      doc.setDrawColor(30, 30, 30);
      doc.setLineWidth(1.2);
      doc.rect(380, 588, RIGHT - 380, 30);
      doc.line(480, 588, 480, 618);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.text('TOTAL', 394, 608);
      doc.text(`S/ ${Number(proforma.total).toFixed(2)}`, 490, 608);
    } else {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(9);
      doc.setTextColor(90, 90, 90);
      doc.text('Continúa en la página siguiente...', RIGHT, 606, { align: 'right' });
    }

    // Cuentas y pie fijo en TODAS las páginas
    const footerY = 688;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(20, 20, 20);
    doc.text('YAPE', LEFT, footerY);
    doc.text('BBVA (JESSMI SRL)', LEFT, footerY + 16);
    doc.text('BCP SOLES (Luis Trejo)', LEFT, footerY + 32);

    doc.setFont('helvetica', 'normal');
    doc.text(':  981 392 826  (Luis T.)', 155, footerY);
    doc.text(':  Cta: 011-131-000200437864-08   •   CCI: 0011-0131-0200437864', 155, footerY + 16);
    doc.text(':  Cta: 19124181575032   •   CCI: 00219112418157503257', 155, footerY + 32);

    doc.setDrawColor(253, 185, 19);
    doc.setLineWidth(3);
    doc.line(LEFT, 772, RIGHT, 772);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('GRACIAS POR SU PREFERENCIA', PAGE_W / 2, 795, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(120, 120, 120);
    doc.text(`Página ${idx + 1} de ${totalPages}`, RIGHT, 822, { align: 'right' });
  });

  doc.save(`${proforma.numero}.pdf`);
}
