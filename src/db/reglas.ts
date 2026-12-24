/** Reglas de oferta (HU-05) y días de alerta (HU-03), guardados en la base del negocio. */
import type { SQLiteDatabase } from 'expo-sqlite';

import type { ReglaOferta } from '../lib/inventario';
import { guardarAjuste, leerAjuste } from './ajustes';

export type Regla = ReglaOferta & { id: number };

export function listarReglas(db: SQLiteDatabase): Promise<Regla[]> {
  return db.getAllAsync<Regla>('SELECT id, dias, descuento FROM reglas_oferta ORDER BY dias');
}

export async function guardarRegla(db: SQLiteDatabase, r: ReglaOferta, id?: number): Promise<void> {
  if (id) await db.runAsync('UPDATE reglas_oferta SET dias = ?, descuento = ? WHERE id = ?', r.dias, r.descuento, id);
  else await db.runAsync('INSERT INTO reglas_oferta (dias, descuento) VALUES (?, ?)', r.dias, r.descuento);
}

export async function borrarRegla(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM reglas_oferta WHERE id = ?', id);
}

export const DIAS_ALERTA_OPCIONES = [15, 30, 45, 60] as const;

/** Ventana de alerta en días (30 por defecto: tramos de 30, 15 y 7). */
export async function leerDiasAlerta(db: SQLiteDatabase): Promise<number> {
  const n = Number(await leerAjuste(db, 'dias_alerta'));
  return Number.isInteger(n) && n > 0 ? n : 30;
}

export async function guardarDiasAlerta(db: SQLiteDatabase, dias: number): Promise<void> {
  await guardarAjuste(db, 'dias_alerta', String(dias));
}
