/** Productos: alta, edición, borrado, búsqueda por código (HU-01) y listados con stock calculado desde los lotes. */
import type { SQLiteDatabase } from 'expo-sqlite';

import { codigoInterno } from '../lib/codigos';
import { hoyISO, marcaLocal } from '../lib/format';
import { sumarDias } from '../lib/fechas';
import type { DatosProducto } from '../lib/producto';
import { leerDiasAlerta } from './reglas';

export type Producto = {
  id: number;
  codigo: string | null;
  nombre: string;
  categoria: string | null;
  costo: number;
  precio: number;
  minimo: number;
  favorito: number;
  creado_en: string;
  stock: number;
  /** Vencimiento más próximo de un lote con existencias. */
  proximo: string | null;
  lotes: number;
};

export type Filtro = 'todos' | 'agotarse' | 'alerta' | 'favoritos' | 'sin_stock';
export type Orden = 'nombre' | 'stock' | 'vence' | 'valor';

const STOCK = '(SELECT COALESCE(SUM(l.cantidad), 0) FROM lotes l WHERE l.producto_id = p.id)';
const PROXIMO = '(SELECT MIN(l.vence) FROM lotes l WHERE l.producto_id = p.id AND l.cantidad > 0 AND l.vence IS NOT NULL)';
const COLUMNAS = `p.id, p.codigo, p.nombre, p.categoria, p.costo, p.precio, p.minimo, p.favorito, COALESCE(p.creado_en, date('now')) AS creado_en, ${STOCK} AS stock, ${PROXIMO} AS proximo, (SELECT COUNT(*) FROM lotes l WHERE l.producto_id = p.id AND l.cantidad > 0) AS lotes`;

export const MENSAJE_CODIGO_REPETIDO = 'Ya hay un producto con ese código';

export async function listarProductos(db: SQLiteDatabase, o: { busqueda?: string; categoria?: string | null; filtro?: Filtro; orden?: Orden } = {}): Promise<Producto[]> {
  const donde: string[] = ['p.activo = 1'];
  const args: (string | number)[] = [];
  if (o.busqueda?.trim()) {
    donde.push('(p.nombre LIKE ? OR p.codigo LIKE ?)');
    const b = `%${o.busqueda.trim()}%`;
    args.push(b, b);
  }
  if (o.categoria) {
    donde.push('p.categoria = ?');
    args.push(o.categoria);
  }
  if (o.filtro === 'favoritos') donde.push('p.favorito = 1');
  if (o.filtro === 'agotarse') donde.push(`${STOCK} > 0 AND ${STOCK} <= p.minimo`);
  if (o.filtro === 'sin_stock') donde.push(`${STOCK} = 0`);
  if (o.filtro === 'alerta') {
    donde.push(`${PROXIMO} <= ?`);
    args.push(sumarDias(hoyISO(), await leerDiasAlerta(db)));
  }
  const orden = { nombre: 'p.nombre COLLATE NOCASE', stock: 'stock ASC, p.nombre', vence: 'proximo IS NULL, proximo, p.nombre', valor: 'stock * p.costo DESC, p.nombre' }[o.orden ?? 'nombre'];
  return db.getAllAsync<Producto>(`SELECT ${COLUMNAS} FROM productos p WHERE ${donde.join(' AND ')} ORDER BY ${orden}`, ...args);
}

export function obtenerProducto(db: SQLiteDatabase, id: number): Promise<Producto | null> {
  return db.getFirstAsync<Producto>(`SELECT ${COLUMNAS} FROM productos p WHERE p.id = ?`, id);
}

/** HU-01: busca el producto del código leído (o escrito). */
export function buscarPorCodigo(db: SQLiteDatabase, codigo: string): Promise<Producto | null> {
  return db.getFirstAsync<Producto>(`SELECT ${COLUMNAS} FROM productos p WHERE p.codigo = ? AND p.activo = 1`, codigo);
}

async function codigoUsado(db: SQLiteDatabase, codigo: string, excepto?: number): Promise<boolean> {
  const f = await db.getFirstAsync<{ id: number }>('SELECT id FROM productos WHERE codigo = ? AND id != ?', codigo, excepto ?? -1);
  return !!f;
}

/** Siguiente código interno libre para un producto sin código impreso. */
export async function siguienteCodigoInterno(db: SQLiteDatabase): Promise<string> {
  const n = (await db.getFirstAsync<{ n: number }>("SELECT COUNT(*) AS n FROM productos WHERE codigo LIKE '200%'"))?.n ?? 0;
  for (let i = n + 1; ; i++) {
    const c = codigoInterno(i);
    if (!(await codigoUsado(db, c))) return c;
  }
}

export async function crearProducto(db: SQLiteDatabase, d: DatosProducto, hoy = hoyISO()): Promise<number> {
  if (await codigoUsado(db, d.codigo)) throw new Error(MENSAJE_CODIGO_REPETIDO);
  const r = await db.runAsync(
    'INSERT INTO productos (codigo, nombre, categoria, costo, precio, minimo, creado_en, actualizado_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    d.codigo,
    d.nombre,
    d.categoria,
    d.costo,
    d.precio,
    d.minimo,
    hoy,
    marcaLocal(new Date()),
  );
  return r.lastInsertRowId;
}

export async function actualizarProducto(db: SQLiteDatabase, id: number, d: DatosProducto): Promise<void> {
  if (await codigoUsado(db, d.codigo, id)) throw new Error(MENSAJE_CODIGO_REPETIDO);
  await db.runAsync('UPDATE productos SET codigo = ?, nombre = ?, categoria = ?, costo = ?, precio = ?, minimo = ?, actualizado_en = ? WHERE id = ?', d.codigo, d.nombre, d.categoria, d.costo, d.precio, d.minimo, marcaLocal(new Date()), id);
}

/** Borra el producto con sus lotes, movimientos y bajas (ON DELETE CASCADE). */
export async function borrarProducto(db: SQLiteDatabase, id: number): Promise<void> {
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM movimientos WHERE producto_id = ?', id);
    await db.runAsync('DELETE FROM bajas WHERE producto_id = ?', id);
    await db.runAsync('DELETE FROM lotes WHERE producto_id = ?', id);
    await db.runAsync('DELETE FROM productos WHERE id = ?', id);
  });
}

export async function alternarFavorito(db: SQLiteDatabase, id: number): Promise<boolean> {
  await db.runAsync('UPDATE productos SET favorito = 1 - favorito WHERE id = ?', id);
  return ((await db.getFirstAsync<{ favorito: number }>('SELECT favorito FROM productos WHERE id = ?', id))?.favorito ?? 0) === 1;
}

/** Cantidad de productos por categoría (chips con contador). */
export async function contarPorCategoria(db: SQLiteDatabase): Promise<Record<string, number>> {
  const filas = await db.getAllAsync<{ categoria: string | null; n: number }>('SELECT categoria, COUNT(*) AS n FROM productos WHERE activo = 1 GROUP BY categoria');
  return Object.fromEntries(filas.map((f) => [f.categoria ?? 'otros', f.n]));
}
