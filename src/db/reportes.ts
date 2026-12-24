/** Consultas de resumen: inicio, sin rotación (HU-04), pérdidas evitadas (HU-06), estadísticas e historial. */
import type { SQLiteDatabase } from 'expo-sqlite';

import { hoyISO } from '../lib/format';
import { sumarDias } from '../lib/fechas';
import { redondear, reportePerdidas, sinRotacion, type BajaReporte, type ProductoRotacion, type VentaLote } from '../lib/inventario';
import { leerDiasAlerta } from './reglas';

export type ResumenInicio = { productos: number; unidades: number; valor: number; alerta: number; vencidos: number; agotarse: number; ventasHoy: number; totalHoy: number; diasAlerta: number };

export async function resumenInicio(db: SQLiteDatabase, hoy = hoyISO()): Promise<ResumenInicio> {
  const diasAlerta = await leerDiasAlerta(db);
  const inv = await db.getFirstAsync<{ productos: number; unidades: number; valor: number }>(
    'SELECT (SELECT COUNT(*) FROM productos WHERE activo = 1) AS productos, COALESCE(SUM(l.cantidad), 0) AS unidades, COALESCE(SUM(l.cantidad * l.costo), 0) AS valor FROM lotes l JOIN productos p ON p.id = l.producto_id WHERE p.activo = 1',
  );
  const lotes = await db.getFirstAsync<{ alerta: number; vencidos: number }>(
    'SELECT SUM(CASE WHEN vence >= ? AND vence <= ? THEN 1 ELSE 0 END) AS alerta, SUM(CASE WHEN vence < ? THEN 1 ELSE 0 END) AS vencidos FROM lotes WHERE cantidad > 0 AND vence IS NOT NULL',
    hoy,
    sumarDias(hoy, diasAlerta),
    hoy,
  );
  const agotarse = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM productos p WHERE p.activo = 1 AND p.minimo > 0 AND (SELECT COALESCE(SUM(cantidad), 0) FROM lotes WHERE producto_id = p.id) <= p.minimo');
  const v = await db.getFirstAsync<{ n: number; total: number }>('SELECT COUNT(*) AS n, COALESCE(SUM(total), 0) AS total FROM ventas WHERE substr(fecha, 1, 10) = ?', hoy);
  return {
    productos: inv?.productos ?? 0,
    unidades: inv?.unidades ?? 0,
    valor: redondear(inv?.valor ?? 0),
    alerta: lotes?.alerta ?? 0,
    vencidos: lotes?.vencidos ?? 0,
    agotarse: agotarse?.n ?? 0,
    ventasHoy: v?.n ?? 0,
    totalHoy: redondear(v?.total ?? 0),
    diasAlerta,
  };
}

/** HU-04: productos sin ventas en el período, con su costo inmovilizado. */
export async function productosSinRotacion(db: SQLiteDatabase, periodo: number, hoy = hoyISO()) {
  const filas = await db.getAllAsync<ProductoRotacion & { categoria: string | null; precio: number }>(
    `SELECT p.id, p.nombre, p.categoria, p.precio, COALESCE(p.creado_en, date('now')) AS creado_en, p.costo,
      (SELECT COALESCE(SUM(cantidad), 0) FROM lotes WHERE producto_id = p.id) AS stock,
      (SELECT MAX(fecha) FROM movimientos WHERE producto_id = p.id AND tipo = 'venta') AS ultimaVenta
     FROM productos p WHERE p.activo = 1`,
  );
  const recientes = filas.filter((f) => f.stock > 0 && f.creado_en.slice(0, 10) > sumarDias(hoy, -periodo) && !f.ultimaVenta).length;
  return { lista: sinRotacion(filas, periodo, hoy) as (ReturnType<typeof sinRotacion>[number] & { categoria: string | null; precio: number })[], recientes };
}

/** HU-06: datos del mes (AAAA-MM) para el reporte de pérdidas evitadas. */
export async function datosReporte(db: SQLiteDatabase, mes: string) {
  const diasAlerta = await leerDiasAlerta(db);
  const ventas = await db.getAllAsync<VentaLote>(
    "SELECT m.fecha, m.cantidad, m.precio_unitario AS precio, COALESCE(m.costo_unitario, l.costo, 0) AS costo, l.vence FROM movimientos m LEFT JOIN lotes l ON l.id = m.lote_id WHERE m.tipo = 'venta' AND substr(m.fecha, 1, 7) = ?",
    mes,
  );
  const bajas = await db.getAllAsync<BajaReporte & { nombre: string }>('SELECT b.fecha, b.cantidad, b.costo, b.motivo, p.nombre FROM bajas b JOIN productos p ON p.id = b.producto_id WHERE substr(b.fecha, 1, 7) = ? ORDER BY b.fecha DESC', mes);
  const total = await db.getFirstAsync<{ total: number }>('SELECT COALESCE(SUM(total), 0) AS total FROM ventas WHERE substr(fecha, 1, 7) = ?', mes);
  const rescatados = await db.getAllAsync<{ nombre: string; unidades: number; monto: number; vence: string }>(
    `SELECT p.nombre, SUM(m.cantidad) AS unidades, SUM(m.cantidad * m.precio_unitario) AS monto, l.vence FROM movimientos m JOIN lotes l ON l.id = m.lote_id JOIN productos p ON p.id = m.producto_id
     WHERE m.tipo = 'venta' AND substr(m.fecha, 1, 7) = ? AND l.vence IS NOT NULL AND substr(m.fecha, 1, 10) >= date(l.vence, '-' || ? || ' days') GROUP BY l.id ORDER BY monto DESC LIMIT 20`,
    mes,
    diasAlerta,
  );
  return { reporte: reportePerdidas({ ventas, bajas, mes, diasAlerta }), bajas, rescatados, totalVentas: redondear(total?.total ?? 0), diasAlerta };
}

/** Ventas por día (últimos `dias`), por categoría y los más vendidos, para Estadísticas. */
export async function estadisticas(db: SQLiteDatabase, dias = 7, hoy = hoyISO()) {
  const desde = sumarDias(hoy, -(dias - 1));
  const porDia = await db.getAllAsync<{ dia: string; total: number }>('SELECT substr(fecha, 1, 10) AS dia, SUM(total) AS total FROM ventas WHERE substr(fecha, 1, 10) >= ? GROUP BY dia', desde);
  const mapa = new Map(porDia.map((d) => [d.dia, d.total]));
  const serie = Array.from({ length: dias }, (_, i) => {
    const dia = sumarDias(desde, i);
    return { dia, total: redondear(mapa.get(dia) ?? 0) };
  });
  const categorias = await db.getAllAsync<{ categoria: string | null; total: number }>(
    "SELECT p.categoria, SUM(m.cantidad * m.precio_unitario) AS total FROM movimientos m JOIN productos p ON p.id = m.producto_id WHERE m.tipo = 'venta' AND substr(m.fecha, 1, 10) >= ? GROUP BY p.categoria ORDER BY total DESC",
    desde,
  );
  const top = await db.getAllAsync<{ id: number; nombre: string; unidades: number; total: number }>(
    "SELECT p.id, p.nombre, SUM(m.cantidad) AS unidades, SUM(m.cantidad * m.precio_unitario) AS total FROM movimientos m JOIN productos p ON p.id = m.producto_id WHERE m.tipo = 'venta' AND substr(m.fecha, 1, 10) >= ? GROUP BY p.id ORDER BY unidades DESC LIMIT 5",
    desde,
  );
  const margen = await db.getFirstAsync<{ venta: number; costo: number }>(
    "SELECT COALESCE(SUM(cantidad * precio_unitario), 0) AS venta, COALESCE(SUM(cantidad * COALESCE(costo_unitario, 0)), 0) AS costo FROM movimientos WHERE tipo = 'venta' AND substr(fecha, 1, 10) >= ?",
    desde,
  );
  return { serie, categorias, top, venta: redondear(margen?.venta ?? 0), ganancia: redondear((margen?.venta ?? 0) - (margen?.costo ?? 0)) };
}

export type TipoMovimiento = 'entrada' | 'venta' | 'baja';
export type Movimiento = { id: number; producto_id: number; nombre: string; tipo: TipoMovimiento; cantidad: number; precio_unitario: number | null; costo_unitario: number | null; fecha: string; registrado_por: string | null; nota: string | null; venta_id: number | null; vence: string | null };

/** Historial de movimientos con filtro por tipo, búsqueda y, opcionalmente, de un solo producto. */
export function listarMovimientos(db: SQLiteDatabase, o: { tipo?: TipoMovimiento | null; busqueda?: string; productoId?: number; limite?: number } = {}): Promise<Movimiento[]> {
  const donde: string[] = ["m.tipo IN ('entrada', 'venta', 'baja')"];
  const args: (string | number)[] = [];
  if (o.tipo) {
    donde.push('m.tipo = ?');
    args.push(o.tipo);
  }
  if (o.productoId) {
    donde.push('m.producto_id = ?');
    args.push(o.productoId);
  }
  if (o.busqueda?.trim()) {
    donde.push('(p.nombre LIKE ? OR p.codigo LIKE ?)');
    args.push(`%${o.busqueda.trim()}%`, `%${o.busqueda.trim()}%`);
  }
  return db.getAllAsync<Movimiento>(
    `SELECT m.id, m.producto_id, p.nombre, m.tipo, m.cantidad, m.precio_unitario, m.costo_unitario, m.fecha, m.registrado_por, m.nota, m.venta_id, l.vence FROM movimientos m JOIN productos p ON p.id = m.producto_id LEFT JOIN lotes l ON l.id = m.lote_id WHERE ${donde.join(' AND ')} ORDER BY m.fecha DESC, m.id DESC LIMIT ${o.limite ?? 300}`,
    ...args,
  );
}
