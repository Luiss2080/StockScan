/** Cómo se muestra cada lote según sus días restantes (HU-03). */
import { diasRestantes, tramoAlerta, type Tramo } from '../../lib/inventario';

export type TonoLote = 'peligro' | 'alerta' | 'aviso' | 'marca' | 'neutro' | 'exito';

export function estadoLote(vence: string | null, cantidad: number, hoy: string, diasAlerta = 30): { texto: string; tono: TonoLote; dias: number | null; tramo: Tramo | null } {
  const dias = diasRestantes(vence, hoy);
  if (cantidad <= 0) return { texto: 'Agotado', tono: 'neutro', dias, tramo: null };
  if (dias == null) return { texto: 'No vence', tono: 'exito', dias, tramo: null };
  const tramo = tramoAlerta(dias, diasAlerta);
  if (tramo === 'vencido') return { texto: dias === -1 ? 'Venció ayer' : `Venció hace ${-dias} días`, tono: 'peligro', dias, tramo };
  const texto = dias === 0 ? 'Vence hoy' : dias === 1 ? 'Vence mañana' : `Vence en ${dias} días`;
  if (tramo === 7) return { texto, tono: 'peligro', dias, tramo };
  if (tramo === 15) return { texto, tono: 'alerta', dias, tramo };
  if (tramo === 30) return { texto, tono: 'aviso', dias, tramo };
  return { texto, tono: 'exito', dias, tramo: null };
}

export const NOMBRE_TRAMO: Record<string, string> = { vencido: 'Vencidos', 7: '7 días o menos', 15: '8 a 15 días', 30: '16 días o más' };
