/** Consultas generales del negocio: nombre, avisos leídos y reclamos. */
import type { SQLiteDatabase } from 'expo-sqlite';
import { marcaLocal } from '../lib/format';

import { leerAjuste } from './ajustes';

export async function nombreOrganizacion(db: SQLiteDatabase): Promise<string> {
  return (await leerAjuste(db, 'organizacion_nombre')) ?? 'Mi negocio';
}

// ───────────────────────── Avisos ─────────────────────────

export async function avisosLeidos(db: SQLiteDatabase): Promise<Set<string>> {
  return new Set((await db.getAllAsync<{ clave: string }>('SELECT clave FROM avisos_leidos')).map((f) => f.clave));
}

export async function marcarAvisosLeidos(db: SQLiteDatabase, claves: string[], ahora = marcaLocal()): Promise<void> {
  if (!claves.length) return;
  await db.withTransactionAsync(async () => {
    for (const c of claves) await db.runAsync('INSERT OR IGNORE INTO avisos_leidos (clave, leido_en) VALUES (?, ?)', c, ahora);
  });
}

export async function marcarAvisoNoLeido(db: SQLiteDatabase, clave: string): Promise<void> {
  await db.runAsync('DELETE FROM avisos_leidos WHERE clave = ?', clave);
}

// ───────────────────────── Reclamos y sugerencias ─────────────────────────

export type EstadoReclamo = 'abierto' | 'en_revision' | 'resuelto';
export type Reclamo = { id: number; tema: string; detalle: string; estado: EstadoReclamo; creado_en: string; actualizado_en: string; nota: string | null };

export function listarReclamos(db: SQLiteDatabase): Promise<Reclamo[]> {
  return db.getAllAsync<Reclamo>("SELECT id, tema, detalle, estado, creado_en, actualizado_en, nota FROM reclamos ORDER BY CASE estado WHEN 'resuelto' THEN 1 ELSE 0 END, creado_en DESC, id DESC");
}

export async function crearReclamo(db: SQLiteDatabase, r: { tema: string; detalle: string }, ahora = marcaLocal()): Promise<number> {
  const x = await db.runAsync("INSERT INTO reclamos (tema, detalle, estado, creado_en, actualizado_en) VALUES (?, ?, 'abierto', ?, ?)", r.tema.trim(), r.detalle.trim(), ahora, ahora);
  return x.lastInsertRowId;
}

export async function cambiarEstadoReclamo(db: SQLiteDatabase, id: number, estado: EstadoReclamo, nota?: string | null, ahora = marcaLocal()): Promise<void> {
  await db.runAsync('UPDATE reclamos SET estado = ?, nota = COALESCE(?, nota), actualizado_en = ? WHERE id = ?', estado, nota?.trim() || null, ahora, id);
}

export async function borrarReclamo(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM reclamos WHERE id = ?', id);
}

/**
 * Borra los datos de personas: quién registró cada venta, entrada, baja y cierre, los reclamos y los avisos
 * leídos. El inventario y los montos quedan (privacidad: datos personales mínimos y borrables).
 */
export async function vaciarDatosPersonales(db: SQLiteDatabase): Promise<void> {
  await db.withTransactionAsync(async () => {
    for (const tabla of ['ventas', 'movimientos', 'bajas', 'cierres']) await db.runAsync(`UPDATE ${tabla} SET registrado_por = NULL`);
    for (const tabla of ['avisos_leidos', 'reclamos']) await db.runAsync(`DELETE FROM ${tabla}`);
  });
}
