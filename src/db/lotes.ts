/** Lotes con vencimiento (HU-02): entradas, bajas, ofertas aplicadas y la lista para Alertas (HU-03). */
import type { SQLiteDatabase } from 'expo-sqlite';

import { hoyISO, marcaLocal } from '../lib/format';
import { sumarDias } from '../lib/fechas';
import { redondear } from '../lib/inventario';
import { leerDiasAlerta } from './reglas';

export type Lote = {
  id: number;
  producto_id: number;
  vence: string | null;
  cantidad: number;
  cantidad_inicial: number;
  costo: number;
  ingreso: string;
  precio_oferta: number | null;
  oferta_desde: string | null;
  nota: string | null;
};

export type LoteConProducto = Lote & { nombre: string; codigo: string | null; categoria: string | null; precio: number; costo_producto: number };

const COLUMNAS = 'l.id, l.producto_id, l.vence, l.cantidad, l.cantidad_inicial, l.costo, l.ingreso, l.precio_oferta, l.oferta_desde, l.nota';

/** Lotes de un producto en orden FEFO (los agotados al final). */
export function lotesDeProducto(db: SQLiteDatabase, productoId: number): Promise<Lote[]> {
  return db.getAllAsync<Lote>(`SELECT ${COLUMNAS} FROM lotes l WHERE l.producto_id = ? ORDER BY l.cantidad = 0, l.vence IS NULL, l.vence, l.ingreso, l.id`, productoId);
}

export function obtenerLote(db: SQLiteDatabase, id: number): Promise<LoteConProducto | null> {
  return db.getFirstAsync<LoteConProducto>(`SELECT ${COLUMNAS}, p.nombre, p.codigo, p.categoria, p.precio, p.costo AS costo_producto FROM lotes l JOIN productos p ON p.id = l.producto_id WHERE l.id = ?`, id);
}

export type EstadoLote = 'todos' | 'alerta' | 'vencidos' | 'vigentes' | 'agotados';

/** Todos los lotes con su producto, filtrados por estado. RP-03: los agotados no entran en «alerta» ni «vencidos». */
export async function listarLotes(db: SQLiteDatabase, estado: EstadoLote = 'todos', busqueda = ''): Promise<LoteConProducto[]> {
  const hoy = hoyISO();
  const donde: string[] = ['p.activo = 1'];
  const args: (string | number)[] = [];
  if (estado === 'alerta') {
    donde.push('l.cantidad > 0 AND l.vence IS NOT NULL AND l.vence >= ? AND l.vence <= ?');
    args.push(hoy, sumarDias(hoy, await leerDiasAlerta(db)));
  } else if (estado === 'vencidos') {
    donde.push('l.cantidad > 0 AND l.vence IS NOT NULL AND l.vence < ?');
    args.push(hoy);
  } else if (estado === 'vigentes') donde.push('l.cantidad > 0');
  else if (estado === 'agotados') donde.push('l.cantidad = 0');
  if (busqueda.trim()) {
    donde.push('(p.nombre LIKE ? OR p.codigo LIKE ?)');
    args.push(`%${busqueda.trim()}%`, `%${busqueda.trim()}%`);
  }
  return db.getAllAsync<LoteConProducto>(
    `SELECT ${COLUMNAS}, p.nombre, p.codigo, p.categoria, p.precio, p.costo AS costo_producto FROM lotes l JOIN productos p ON p.id = l.producto_id WHERE ${donde.join(' AND ')} ORDER BY l.cantidad = 0, l.vence IS NULL, l.vence, p.nombre LIMIT 500`,
    ...args,
  );
}

/** HU-02: una entrada con vencimiento crea un lote con su cantidad (y su movimiento de entrada). */
export async function registrarEntrada(db: SQLiteDatabase, productoId: number, d: { cantidad: number; vence: string | null; costo: number; nota?: string | null }, usuario: string, ahora = new Date()): Promise<number> {
  let id = 0;
  await db.withTransactionAsync(async () => {
    const r = await db.runAsync('INSERT INTO lotes (producto_id, vence, cantidad, cantidad_inicial, costo, ingreso, nota) VALUES (?, ?, ?, ?, ?, ?, ?)', productoId, d.vence, d.cantidad, d.cantidad, d.costo, hoyISO(ahora), d.nota ?? null);
    id = r.lastInsertRowId;
    await db.runAsync("INSERT INTO movimientos (producto_id, tipo, cantidad, costo_unitario, lote_id, fecha, registrado_por) VALUES (?, 'entrada', ?, ?, ?, ?, ?)", productoId, d.cantidad, d.costo, id, marcaLocal(ahora), usuario);
    // El costo del producto queda con el de la última compra.
    await db.runAsync('UPDATE productos SET costo = ? WHERE id = ?', d.costo, productoId);
  });
  return id;
}

export const MENSAJE_BAJA_EXCEDE = 'No puedes dar de baja más de lo que queda en el lote';

/** Baja de mercadería (vencida, dañada…): descuenta del lote y queda para el reporte de pérdidas (HU-06). */
export async function registrarBaja(db: SQLiteDatabase, loteId: number, cantidad: number, motivo: string, usuario: string, ahora = new Date()): Promise<void> {
  await db.withTransactionAsync(async () => {
    const l = await db.getFirstAsync<{ producto_id: number; cantidad: number; costo: number }>('SELECT producto_id, cantidad, costo FROM lotes WHERE id = ?', loteId);
    if (!l) throw new Error('El lote ya no existe');
    if (!Number.isInteger(cantidad) || cantidad <= 0) throw new Error('Usa un número entero mayor a cero');
    if (cantidad > l.cantidad) throw new Error(MENSAJE_BAJA_EXCEDE);
    await db.runAsync('UPDATE lotes SET cantidad = cantidad - ? WHERE id = ?', cantidad, loteId);
    await db.runAsync('INSERT INTO bajas (lote_id, producto_id, cantidad, motivo, costo, fecha, registrado_por) VALUES (?, ?, ?, ?, ?, ?, ?)', loteId, l.producto_id, cantidad, motivo, l.costo, marcaLocal(ahora), usuario);
    await db.runAsync("INSERT INTO movimientos (producto_id, tipo, cantidad, costo_unitario, lote_id, fecha, registrado_por, nota) VALUES (?, 'baja', ?, ?, ?, ?, ?, ?)", l.producto_id, cantidad, l.costo, loteId, marcaLocal(ahora), usuario, motivo);
  });
}

/** HU-05: guarda el precio de oferta del lote (las ventas de ese lote lo usan). */
export async function aplicarOferta(db: SQLiteDatabase, loteId: number, precio: number | null, hoy = hoyISO()): Promise<void> {
  await db.runAsync('UPDATE lotes SET precio_oferta = ?, oferta_desde = ? WHERE id = ?', precio == null ? null : redondear(precio), precio == null ? null : hoy, loteId);
}

export const MENSAJE_LOTE_USADO = 'Ese lote ya tiene ventas o bajas: no se puede borrar';

/** Borra un lote cargado por error (solo si todavía no se vendió ni se dio de baja nada de él). */
export async function borrarLote(db: SQLiteDatabase, id: number): Promise<void> {
  await db.withTransactionAsync(async () => {
    const usado = await db.getFirstAsync("SELECT 1 AS x FROM movimientos WHERE lote_id = ? AND tipo != 'entrada'", id);
    if (usado) throw new Error(MENSAJE_LOTE_USADO);
    await db.runAsync('DELETE FROM movimientos WHERE lote_id = ? AND tipo = ?', id, 'entrada');
    await db.runAsync('DELETE FROM lotes WHERE id = ?', id);
  });
}
