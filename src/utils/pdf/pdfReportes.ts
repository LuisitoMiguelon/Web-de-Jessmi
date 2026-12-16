import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { ClienteEstadoCuenta, Deudor, ReporteVentas } from '../../types';
import { formatMetodosList, formatMoney } from '../formatters';

export function generarPdfReporteVentas(tituloPeriodo: string, reporte: ReporteVentas) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('FERRETERÍA JESSMI - REPORTE DE VENTAS', 40, 48);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(tituloPeriodo, 40, 66);
  doc.setDrawColor(253, 185, 19);
  doc.setLineWidth(2.5);
  doc.line(40, 76, 555, 76);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(`Total Vendido: ${formatMoney(reporte.resumen.total_vendido)}`, 40, 98);
  doc.text(`Cobrado: ${formatMoney(reporte.resumen.total_cobrado)}`, 220, 98);
  doc.text(`Fiado: ${formatMoney(reporte.resumen.total_por_cobrar)}`, 380, 98);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  const pm = reporte.por_metodo;
  doc.text(
    `Yape/Plin/Depósito: ${formatMoney(pm.yape_plin_total)} (${pm.yape_plin_count})   |   ` +
      `Almacén: ${formatMoney(pm.almacen_total)} (${pm.almacen_count})   |   ` +
      `Pagado a Luis: ${formatMoney(pm.pagado_luis_total)} (${pm.pagado_luis_count})`,
    40,
    116
  );
  doc.text(`Cantidad de pedidos: ${reporte.resumen.cantidad_pedidos}`, 40, 132);

  autoTable(doc, {
    startY: 146,
    head: [['CÓDIGO', 'FECHA', 'CLIENTE', 'TOTAL', 'COBRADO', 'DEBE']],
    body: reporte.pedidos.map((p) => [
      p.codigo,
      p.fecha_formateada.slice(0, 10),
      p.cliente_nombre,
      formatMoney(p.total_pedido),
      formatMoney(p.total_abonado),
      formatMoney(p.saldo_pendiente),
    ]),
    headStyles: { fillColor: [30, 30, 30], textColor: [255, 255, 255], fontSize: 8.5 },
    styles: { fontSize: 8.5 },
  });

  doc.save(`Reporte_Ventas_${reporte.desde}_${reporte.hasta}.pdf`);
}

export function generarPdfDeudores(deudores: Deudor[]) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const totalDeuda = deudores.reduce((acc, d) => acc + Number(d.total_deuda || 0), 0);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('FERRETERÍA JESSMI - REPORTE DE DEUDORES', 40, 48);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Total por cobrar: ${formatMoney(totalDeuda)} • ${deudores.length} clientes`, 40, 66);
  doc.setDrawColor(253, 185, 19);
  doc.setLineWidth(2.5);
  doc.line(40, 76, 555, 76);

  autoTable(doc, {
    startY: 94,
    head: [['CLIENTE', 'TELÉFONO', 'PEDIDOS', 'ANTIGÜEDAD', 'DEUDA']],
    body: deudores.map((d) => [
      d.nombre,
      d.telefono || '-',
      String(d.pedidos_pendientes),
      `${d.dias_deuda} d`,
      formatMoney(d.total_deuda),
    ]),
    headStyles: { fillColor: [30, 30, 30], textColor: [255, 255, 255], fontSize: 8.5 },
    styles: { fontSize: 8.5 },
  });

  doc.save('Reporte_Deudores_Jessmi.pdf');
}

export function generarPdfEstadoCuenta(estado: ClienteEstadoCuenta) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('FERRETERÍA JESSMI - ESTADO DE CUENTA', 40, 48);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(
    `Cliente: ${estado.cliente.nombre}   •   Telf: ${estado.cliente.telefono || '-'}`,
    40,
    66
  );
  doc.setDrawColor(253, 185, 19);
  doc.setLineWidth(2.5);
  doc.line(40, 76, 555, 76);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(`Comprado: ${formatMoney(estado.resumen.total_comprado)}`, 40, 98);
  doc.text(`Abonado: ${formatMoney(estado.resumen.total_abonado)}`, 220, 98);
  doc.text(`Deuda Actual: ${formatMoney(estado.resumen.deuda_actual)}`, 390, 98);

  autoTable(doc, {
    startY: 114,
    head: [['PEDIDO', 'FECHA', 'ESTADO / FORMA PAGO', 'TOTAL', 'ABONÓ', 'SALDO']],
    body: estado.pedidos.map((p) => {
      const base =
        Number(p.saldo_pendiente) > 0 && p.estado_entrega === 'ENTREGADO' ? 'DEBE' : p.estado_pago;
      const metodos = formatMetodosList(p.metodos_pago);
      return [
        p.codigo,
        p.fecha_formateada.slice(0, 10),
        metodos ? `${base} (${metodos})` : base,
        formatMoney(p.total_pedido),
        formatMoney(p.total_abonado),
        formatMoney(p.saldo_pendiente),
      ];
    }),
    headStyles: { fillColor: [30, 30, 30], textColor: [255, 255, 255], fontSize: 8.5 },
    styles: { fontSize: 8 },
  });

  const safeName = estado.cliente.nombre.replace(/[^A-Za-z0-9]/g, '_').slice(0, 20);
  doc.save(`EstadoCuenta_${safeName}.pdf`);
}
