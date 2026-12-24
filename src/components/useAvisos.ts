import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';

import { avisosLeidos, listarReclamos } from '../db/organizacion';
import { resumenDia } from '../db/ventas';
import { generarAvisos, type AvisoApp } from '../lib/avisos';
import { sumarDias } from '../lib/fechas';
import { hoyISO } from '../lib/format';
import { usePreferencias } from '../ui/preferencias';

/** Avisos de la campana con su estado de leído. */
export function useAvisos() {
  const db = useSQLiteContext();
  const { avisarAlertas } = usePreferencias();
  const [avisos, setAvisos] = useState<(AvisoApp & { leido: boolean })[] | null>(null);

  const cargar = useCallback(async () => {
    const hoy = hoyISO();
    const [urgentes, vencidos, agotarse, dia, reclamos, leidos] = await Promise.all([
      db.getAllAsync<{ id: number; nombre: string; vence: string; cantidad: number; oferta: number }>(
        'SELECT l.id, p.nombre, l.vence, l.cantidad, l.precio_oferta IS NOT NULL AS oferta FROM lotes l JOIN productos p ON p.id = l.producto_id WHERE p.activo = 1 AND l.cantidad > 0 AND l.vence >= ? AND l.vence <= ? ORDER BY l.vence LIMIT 8',
        hoy,
        sumarDias(hoy, 7),
      ),
      db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM lotes WHERE cantidad > 0 AND vence < ?', hoy),
      db.getAllAsync<{ id: number; nombre: string; stock: number }>(
        'SELECT p.id, p.nombre, (SELECT COALESCE(SUM(cantidad), 0) FROM lotes WHERE producto_id = p.id) AS stock FROM productos p WHERE p.activo = 1 AND p.minimo > 0 AND stock <= p.minimo ORDER BY stock LIMIT 6',
      ),
      resumenDia(db, hoy),
      listarReclamos(db),
      avisosLeidos(db),
    ]);
    const lista = generarAvisos({
      hoy,
      urgentes: urgentes.map((u) => ({ ...u, oferta: !!u.oferta })),
      vencidos: vencidos?.n ?? 0,
      agotarse,
      ventasHoy: dia.ventas,
      cerrado: !!dia.cierre,
      hora: new Date().getHours(),
      reclamos,
      avisarVencimientos: avisarAlertas,
    }).map((a) => ({ ...a, leido: leidos.has(a.clave) }));
    setAvisos(lista);
    return lista;
  }, [db, avisarAlertas]);

  return { avisos, cargar, sinLeer: (avisos ?? []).filter((a) => !a.leido).length };
}
