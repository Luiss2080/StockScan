/** Ventas de varios productos (RP-02: descuentan del lote que vence antes), anulación y cierre diario. */
import type { SQLiteDatabase } from 'expo-sqlite';

import { hoyISO, marcaLocal } from '../lib/format';
import { diferenciaCierre, planificarVenta, redondear, type LoteBase } from '../lib/inventario';

export type ItemVenta = { producto_id: number; cantidad: number };
export type Venta = { id: number; fecha: string; total: number; registrado_por: string | null; items: number; unidades: number };
export type LineaVenta = { producto_id: number; nombre: string; cantidad: number; precio_unitario: number; vence: string | null; lote_id: number | null };

/** Revisa cuánto hay disponible para vender de un producto y a qué precio sale cada parte. */
export async function cotizar(db: SQLiteDatabase, productoId: number, cantidad: number, hoy = hoyISO()) {
  const p = await db.getFirstAsync<{ precio: number; nombre: string }>('SELECT precio, nombre FROM productos WHERE id = ?', productoId);
  if (!p) throw new Error('El producto ya no existe');
  const lotes = await db.getAllAsync<LoteBase>('SELECT id, vence, cantidad, ingreso, precio_oferta FROM lotes WHERE producto_id = ? AND cantidad > 0', productoId);
  return { ...planificarVenta(lotes, cantidad, p.precio, hoy), nombre: p.nombre };
}

/** Registra la venta en una transacción: si algún producto no alcanza, no se guarda nada. */
export async function registrarVenta(db: SQLiteDatabase, items: ItemVenta[], usuario: string, ahora = new Date()): Promise<{ id: number; total: number }> {
  if (!items.length) throw new Error('Agrega al menos un producto');
  const hoy = hoyISO(ahora);
  let id = 0;
  let total = 0;
  await db.withTransactionAsync(async () => {
    const planes = [];
    for (const it of items) {
      const c = await cotizar(db, it.producto_id, it.cantidad, hoy);
      if (c.faltante > 0) throw new Error(`De ${c.nombre} solo hay ${c.disponible} para vender`);
      planes.push({ it, c });
    }
    total = redondear(planes.reduce((s, x) => s + x.c.asignaciones.reduce((t, a) => t + a.cantidad * a.precio, 0), 0));
    const fecha = marcaLocal(ahora);
    id = (await db.runAsync('INSERT INTO ventas (fecha, total, registrado_por) VALUES (?, ?, ?)', fecha, total, usuario)).lastInsertRowId;
    for (const { it, c } of planes) {
      for (const a of c.asignaciones) {
        await db.runAsync('UPDATE lotes SET cantidad = cantidad - ? WHERE id = ?', a.cantidad, a.lote_id);
        await db.runAsync(
          "INSERT INTO movimientos (producto_id, tipo, cantidad, precio_unitario, costo_unitario, venta_id, lote_id, fecha, registrado_por) SELECT ?, 'venta', ?, ?, costo, ?, id, ?, ? FROM lotes WHERE id = ?",
          it.producto_id,
          a.cantidad,
          a.precio,
          id,
          fecha,
          usuario,
          a.lote_id,
        );
      }
    }
  });
  return { id, total };
}

export function listarVentas(db: SQLiteDatabase, dia?: string, limite = 100): Promise<Venta[]> {
  const sql = `SELECT v.id, v.fecha, v.total, v.registrado_por, COUNT(DISTINCT m.producto_id) AS items, COALESCE(SUM(m.cantidad), 0) AS unidades FROM ventas v LEFT JOIN movimientos m ON m.venta_id = v.id ${dia ? 'WHERE substr(v.fecha, 1, 10) = ?' : ''} GROUP BY v.id ORDER BY v.fecha DESC LIMIT ${limite}`;
  return dia ? db.getAllAsync<Venta>(sql, dia) : db.getAllAsync<Venta>(sql);
}

export function lineasDeVenta(db: SQLiteDatabase, ventaId: number): Promise<LineaVenta[]> {
  return db.getAllAsync<LineaVenta>('SELECT m.producto_id, p.nombre, m.cantidad, m.precio_unitario, l.vence, m.lote_id FROM movimientos m JOIN productos p ON p.id = m.producto_id LEFT JOIN lotes l ON l.id = m.lote_id WHERE m.venta_id = ? ORDER BY p.nombre', ventaId);
}

export const MENSAJE_DIA_CERRADO = 'Ese día ya tiene cierre de caja: no se puede anular la venta';

/** Anula la venta: devuelve las unidades a sus lotes y borra sus movimientos (RB-04: se confirma antes). */
export async function anularVenta(db: SQLiteDatabase, ventaId: number): Promise<void> {
  await db.withTransactionAsync(async () => {
    const v = await db.getFirstAsync<{ fecha: string }>('SELECT fecha FROM ventas WHERE id = ?', ventaId);
    if (!v) throw new Error('La venta ya no existe');
    if (await db.getFirstAsync('SELECT 1 AS x FROM cierres WHERE fecha = ?', v.fecha.slice(0, 10))) throw new Error(MENSAJE_DIA_CERRADO);
    const movs = await db.getAllAsync<{ lote_id: number | null; cantidad: number }>('SELECT lote_id, cantidad FROM movimientos WHERE venta_id = ?', ventaId);
    for (const m of movs) if (m.lote_id) await db.runAsync('UPDATE lotes SET cantidad = cantidad + ? WHERE id = ?', m.cantidad, m.lote_id);
    await db.runAsync('DELETE FROM movimientos WHERE venta_id = ?', ventaId);
    await db.runAsync('DELETE FROM ventas WHERE id = ?', ventaId);
  });
}

// ───────────────────────── Cierre diario ─────────────────────────

export type Cierre = { id: number; fecha: string; total: number; efectivo: number; diferencia: number; ventas: number; nota: string | null; registrado_por: string | null };

export async function resumenDia(db: SQLiteDatabase, dia = hoyISO()): Promise<{ total: number; ventas: number; cierre: Cierre | null }> {
  const r = await db.getFirstAsync<{ total: number; ventas: number }>('SELECT COALESCE(SUM(total), 0) AS total, COUNT(*) AS ventas FROM ventas WHERE substr(fecha, 1, 10) = ?', dia);
  const cierre = await db.getFirstAsync<Cierre>('SELECT * FROM cierres WHERE fecha = ?', dia);
  return { total: redondear(r?.total ?? 0), ventas: r?.ventas ?? 0, cierre };
}

export async function cerrarDia(db: SQLiteDatabase, efectivo: number, usuario: string, nota: string | null, dia = hoyISO()): Promise<Cierre> {
  const r = await resumenDia(db, dia);
  if (r.cierre) throw new Error('Este día ya está cerrado');
  const diferencia = diferenciaCierre(r.total, efectivo);
  await db.runAsync('INSERT INTO cierres (fecha, total, efectivo, diferencia, ventas, nota, registrado_por) VALUES (?, ?, ?, ?, ?, ?, ?)', dia, r.total, efectivo, diferencia, r.ventas, nota, usuario);
  return (await resumenDia(db, dia)).cierre!;
}

export function listarCierres(db: SQLiteDatabase, limite = 30): Promise<Cierre[]> {
  return db.getAllAsync<Cierre>(`SELECT * FROM cierres ORDER BY fecha DESC LIMIT ${limite}`);
}
