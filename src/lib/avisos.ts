/** Notificaciones de la campana, calculadas desde los datos (sin servidor). Lógica pura. */

export type AvisoApp = {
  /** Clave estable: si cambia el dato, cambia la clave y el aviso vuelve a quedar sin leer. */
  clave: string;
  titulo: string;
  texto: string;
  icono: 'alarm' | 'trash' | 'trending-down' | 'cash' | 'chatbox-ellipses' | 'pricetag';
  tono: 'alerta' | 'marca' | 'aviso' | 'exito' | 'peligro';
  ruta: string;
};

export type DatosAvisos = {
  hoy: string;
  /** Lotes con existencias que vencen en 7 días o menos (RP-03: los vacíos no cuentan). */
  urgentes: { id: number; nombre: string; vence: string; cantidad: number; oferta: boolean }[];
  vencidos: number;
  agotarse: { id: number; nombre: string; stock: number }[];
  ventasHoy: number;
  cerrado: boolean;
  hora: number;
  reclamos: { id: number; tema: string; estado: string; actualizado_en: string; nota: string | null }[];
  avisarVencimientos: boolean;
};

const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;

export function generarAvisos(d: DatosAvisos): AvisoApp[] {
  const avisos: AvisoApp[] = [];
  if (d.avisarVencimientos) {
    for (const l of d.urgentes) {
      avisos.push({
        clave: `vence:${l.id}:${l.vence}:${l.cantidad}`,
        titulo: `${l.nombre} vence pronto`,
        texto: `${plural(l.cantidad, 'unidad', 'unidades')} vencen el ${l.vence.split('-').reverse().join('/')}. ${l.oferta ? 'Ya tiene oferta.' : 'Aplica una oferta para venderlas.'}`,
        icono: l.oferta ? 'pricetag' : 'alarm',
        tono: 'alerta',
        ruta: `/sugerencia-oferta?lote=${l.id}`,
      });
    }
    if (d.vencidos > 0) {
      avisos.push({ clave: `vencidos:${d.hoy}:${d.vencidos}`, titulo: `${plural(d.vencidos, 'lote vencido', 'lotes vencidos')} con existencias`, texto: 'Dales de baja para que el stock sea real y cuenten en el reporte de pérdidas.', icono: 'trash', tono: 'peligro', ruta: '/alertas-dias-restantes?tramo=vencido' });
    }
  }
  for (const p of d.agotarse) {
    avisos.push({ clave: `agotarse:${p.id}:${p.stock}`, titulo: `${p.nombre} se está agotando`, texto: `Quedan ${plural(p.stock, 'unidad', 'unidades')}. Carga una entrada cuando llegue el pedido.`, icono: 'trending-down', tono: 'aviso', ruta: `/detalle/${p.id}` });
  }
  if (d.ventasHoy > 0 && !d.cerrado && d.hora >= 19) {
    avisos.push({ clave: `cierre:${d.hoy}`, titulo: 'Falta el cierre de caja de hoy', texto: `Hoy registraste ${plural(d.ventasHoy, 'venta', 'ventas')}. Cuenta el efectivo y cierra el día.`, icono: 'cash', tono: 'marca', ruta: '/cierre-diario' });
  }
  for (const r of d.reclamos) {
    if (r.estado !== 'abierto' && r.nota) {
      avisos.push({ clave: `reclamo:${r.id}:${r.estado}:${r.actualizado_en}`, titulo: r.estado === 'resuelto' ? 'Reclamo resuelto' : 'Reclamo en revisión', texto: `${r.tema}: ${r.nota}`, icono: 'chatbox-ellipses', tono: r.estado === 'resuelto' ? 'exito' : 'marca', ruta: '/reclamos' });
    }
  }
  return avisos;
}
