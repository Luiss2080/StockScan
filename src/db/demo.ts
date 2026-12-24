import type { SQLiteDatabase } from 'expo-sqlite';

import { sumarDias } from '../lib/fechas';
import { hoyISO, marcaLocal } from '../lib/format';
import { aleatorio, PRODUCTOS_DEMO } from '../lib/demo';
import { redondear } from '../lib/inventario';
import { guardarAjuste, leerAjuste } from './ajustes';

/** Fecha y hora local (ISO) de un día a una hora en minutos, sin pasar de `tope`. */
function fechaHora(dia: string, minutos: number, tope: Date): string {
  const [a, m, d] = dia.split('-').map(Number);
  const f = new Date(a, m - 1, d, Math.floor(minutos / 60), minutos % 60, (minutos * 7) % 60);
  return marcaLocal(f > tope ? new Date(tope.getTime() - 60000 * (1 + (minutos % 50))) : f);
}

/** Siembra el negocio de demostración una sola vez: productos, lotes, ventas repartidas, bajas, ofertas y cierres. */
export async function sembrarDemo(db: SQLiteDatabase): Promise<void> {
  if (await leerAjuste(db, 'demo_sembrada')) return;
  const hoy = hoyISO();
  const ahora = new Date();
  const azar = aleatorio(2027);
  const hora = () => 8 * 60 + Math.floor(azar() * 12 * 60);
  await db.withTransactionAsync(async () => {
    for (const p of PRODUCTOS_DEMO) {
      const alta = sumarDias(hoy, -p.alta);
      const pid = (
        await db.runAsync('INSERT INTO productos (codigo, nombre, categoria, costo, precio, minimo, favorito, creado_en, actualizado_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)', p.codigo, p.nombre, p.categoria, p.costo, p.precio, p.minimo, p.favorito ? 1 : 0, alta, marcaLocal(ahora))
      ).lastInsertRowId;
      for (const l of p.lotes) {
        const ingreso = sumarDias(hoy, -l.hace);
        const vence = l.vence == null ? null : sumarDias(hoy, l.vence);
        const oferta = l.oferta ? redondear(p.precio * 0.7) : null;
        const ofertaDesde = l.oferta ? sumarDias(hoy, -2) : null;
        const queda = l.cantidad - l.vendidas - (l.baja ?? 0);
        const lid = (
          await db.runAsync('INSERT INTO lotes (producto_id, vence, cantidad, cantidad_inicial, costo, ingreso, precio_oferta, oferta_desde) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', pid, vence, queda, l.cantidad, p.costo, ingreso, oferta, ofertaDesde)
        ).lastInsertRowId;
        await db.runAsync("INSERT INTO movimientos (producto_id, tipo, cantidad, costo_unitario, lote_id, fecha, registrado_por) VALUES (?, 'entrada', ?, ?, ?, ?, 'rosa')", pid, l.cantidad, p.costo, lid, fechaHora(ingreso, 8 * 60 + 15, ahora));
        // Ventas repartidas entre el ingreso y el día anterior al vencimiento (o hoy).
        const ultimo = vence && vence <= hoy ? sumarDias(vence, -1) : hoy;
        const tramo = Math.max(0, Math.round((new Date(ultimo).getTime() - new Date(ingreso).getTime()) / 86400000));
        let resto = l.vendidas;
        while (resto > 0) {
          const n = Math.min(resto, 1 + Math.floor(azar() * 3));
          resto -= n;
          const dia = sumarDias(ingreso, Math.min(tramo, Math.floor(azar() * (tramo + 1))));
          const precio = oferta != null && ofertaDesde && dia >= ofertaDesde ? oferta : p.precio;
          const fecha = fechaHora(dia, hora(), ahora);
          const vid = (await db.runAsync("INSERT INTO ventas (fecha, total, registrado_por) VALUES (?, ?, ?)", fecha, redondear(n * precio), azar() < 0.6 ? 'diego' : 'rosa')).lastInsertRowId;
          await db.runAsync("INSERT INTO movimientos (producto_id, tipo, cantidad, precio_unitario, costo_unitario, venta_id, lote_id, fecha, registrado_por) VALUES (?, 'venta', ?, ?, ?, ?, ?, ?, 'diego')", pid, n, precio, p.costo, vid, lid, fecha);
        }
        if (l.baja && vence) {
          const fecha = fechaHora(sumarDias(vence, 1), 9 * 60, ahora);
          await db.runAsync("INSERT INTO bajas (lote_id, producto_id, cantidad, motivo, costo, fecha, registrado_por) VALUES (?, ?, ?, 'vencido', ?, ?, 'rosa')", lid, pid, l.baja, p.costo, fecha);
          await db.runAsync("INSERT INTO movimientos (producto_id, tipo, cantidad, costo_unitario, lote_id, fecha, registrado_por, nota) VALUES (?, 'baja', ?, ?, ?, ?, 'rosa', 'vencido')", pid, l.baja, p.costo, lid, fecha);
        }
      }
    }
    // Una baja por daño en el mes, para el gráfico por motivo.
    const lote = await db.getFirstAsync<{ id: number; producto_id: number; costo: number }>("SELECT l.id, l.producto_id, l.costo FROM lotes l JOIN productos p ON p.id = l.producto_id WHERE p.nombre = 'Aceite vegetal 900 ml'");
    if (lote) {
      const fecha = fechaHora(sumarDias(hoy, -3), 17 * 60, ahora);
      await db.runAsync("INSERT INTO bajas (lote_id, producto_id, cantidad, motivo, costo, fecha, registrado_por) VALUES (?, ?, 2, 'danado', ?, ?, 'diego')", lote.id, lote.producto_id, lote.costo, fecha);
      await db.runAsync("INSERT INTO movimientos (producto_id, tipo, cantidad, costo_unitario, lote_id, fecha, registrado_por, nota) VALUES (?, 'baja', 2, ?, ?, ?, 'diego', 'danado')", lote.producto_id, lote.costo, lote.id, fecha);
      await db.runAsync('UPDATE lotes SET cantidad = cantidad - 2 WHERE id = ?', lote.id);
    }
    // Cierres de caja de los tres días anteriores.
    for (let d = 1; d <= 3; d++) {
      const dia = sumarDias(hoy, -d);
      const r = await db.getFirstAsync<{ total: number; n: number }>('SELECT COALESCE(SUM(total), 0) AS total, COUNT(*) AS n FROM ventas WHERE substr(fecha, 1, 10) = ?', dia);
      const total = redondear(r?.total ?? 0);
      const efectivo = d === 2 ? total - 5 : total;
      await db.runAsync('INSERT INTO cierres (fecha, total, efectivo, diferencia, ventas, nota, registrado_por) VALUES (?, ?, ?, ?, ?, ?, ?)', dia, total, efectivo, redondear(efectivo - total), r?.n ?? 0, d === 2 ? 'Faltó cambio en monedas' : null, 'rosa');
    }
    await db.runAsync("INSERT INTO reclamos (tema, detalle, estado, creado_en, actualizado_en, nota) VALUES ('Escáner', 'Con poca luz el escáner tarda en leer los códigos pequeños.', 'en_revision', ?, ?, 'Usa la linterna del escáner; lo estamos revisando.')", sumarDias(hoy, -4), sumarDias(hoy, -1));
  });
  await guardarAjuste(db, 'demo_sembrada', '1');
}
