/**
 * Reglas del inventario (lógica pura, con pruebas en __tests__/inventario.test.ts):
 * días restantes y tramos de alerta (HU-03, RP-03), venta por lote que vence antes (HU-02, RP-02),
 * sin rotación (HU-04, RP-04), sugerencia de oferta (HU-05, RP-05) y pérdidas evitadas (HU-06, RP-06).
 */
import { diasEntre, sumarDias } from './fechas';

export const redondear = (n: number) => Math.round(n * 100) / 100;

/** Tramos de alerta por días restantes (HU-03: 30, 15 y 7 días). */
export const TRAMOS = [7, 15, 30] as const;
export type Tramo = 'vencido' | 7 | 15 | 30;

/** Días que faltan para el vencimiento (negativo si ya venció; null si el lote no vence). */
export function diasRestantes(vence: string | null, hoy: string): number | null {
  return vence ? diasEntre(hoy, vence) : null;
}

/** Tramo de un lote según sus días restantes, dentro de la ventana de alerta configurada. */
export function tramoAlerta(dias: number | null, diasAlerta = 30): Tramo | null {
  if (dias == null) return null;
  if (dias < 0) return 'vencido';
  if (dias > diasAlerta) return null;
  return TRAMOS.find((t) => dias <= t) ?? 30;
}

export type LoteBase = { id: number; vence: string | null; cantidad: number; ingreso: string; precio_oferta?: number | null };

/** RP-03: un lote sin existencias no alerta. */
export function debeAlertar(lote: Pick<LoteBase, 'vence' | 'cantidad'>, hoy: string, diasAlerta = 30): boolean {
  return lote.cantidad > 0 && tramoAlerta(diasRestantes(lote.vence, hoy), diasAlerta) != null;
}

/** Orden FEFO: primero el que vence antes; los que no vencen, al final; a igual fecha, el que entró antes. */
export function ordenarFefo<T extends LoteBase>(lotes: T[]): T[] {
  return [...lotes].sort((a, b) => {
    if (a.vence !== b.vence) {
      if (!a.vence) return 1;
      if (!b.vence) return -1;
      return a.vence < b.vence ? -1 : 1;
    }
    return a.ingreso === b.ingreso ? a.id - b.id : a.ingreso < b.ingreso ? -1 : 1;
  });
}

export type Asignacion = { lote_id: number; cantidad: number; precio: number };

/**
 * RP-02: las ventas descuentan primero del lote que vence antes. Los lotes vencidos no se venden
 * (se dan de baja). Cada parte toma el precio de oferta de su lote, si tiene.
 */
export function planificarVenta(lotes: LoteBase[], cantidad: number, precioBase: number, hoy: string): { asignaciones: Asignacion[]; disponible: number; faltante: number } {
  const vendibles = ordenarFefo(lotes.filter((l) => l.cantidad > 0 && !(l.vence && l.vence < hoy)));
  const disponible = vendibles.reduce((s, l) => s + l.cantidad, 0);
  const asignaciones: Asignacion[] = [];
  let resto = cantidad;
  for (const l of vendibles) {
    if (resto <= 0) break;
    const toma = Math.min(resto, l.cantidad);
    asignaciones.push({ lote_id: l.id, cantidad: toma, precio: l.precio_oferta != null ? l.precio_oferta : precioBase });
    resto -= toma;
  }
  return { asignaciones, disponible, faltante: Math.max(0, resto) };
}

export const totalAsignaciones = (a: Asignacion[]) => redondear(a.reduce((s, x) => s + x.cantidad * x.precio, 0));

// ───────────────────────── Sin rotación (HU-04) ─────────────────────────

export const PERIODOS = [15, 30, 60, 90] as const;

export type ProductoRotacion = { id: number; nombre: string; creado_en: string; stock: number; costo: number; ultimaVenta: string | null };
export type SinRotacion = ProductoRotacion & { diasSinVenta: number; inmovilizado: number };

/**
 * Productos con existencias que no se vendieron en el período. RP-04: uno cargado dentro del período
 * todavía no cuenta (no tuvo tiempo de venderse).
 */
export function sinRotacion(productos: ProductoRotacion[], periodo: number, hoy: string): SinRotacion[] {
  const desde = sumarDias(hoy, -periodo);
  return productos
    .filter((p) => p.stock > 0 && p.creado_en.slice(0, 10) <= desde && (!p.ultimaVenta || p.ultimaVenta.slice(0, 10) < desde))
    .map((p) => ({ ...p, diasSinVenta: diasEntre((p.ultimaVenta ?? p.creado_en).slice(0, 10), hoy), inmovilizado: redondear(p.stock * p.costo) }))
    .sort((a, b) => b.inmovilizado - a.inmovilizado);
}

// ───────────────────────── Sugerencia de oferta (HU-05) ─────────────────────────

export type ReglaOferta = { dias: number; descuento: number };

export type Sugerencia = { descuento: number; precioSugerido: number; bajoCosto: boolean; margen: number; regla: ReglaOferta | null };

export const MENSAJE_BAJO_COSTO = 'El precio sugerido no baja del costo sin advertirlo';

/** Regla que corresponde: la de menos días que todavía cubre los días restantes. */
export function reglaPara(dias: number, reglas: ReglaOferta[]): ReglaOferta | null {
  return [...reglas].sort((a, b) => a.dias - b.dias).find((r) => dias <= r.dias) ?? null;
}

/** Propone el descuento según los días restantes. RP-05: avisa si el precio queda debajo del costo. */
export function sugerirOferta(p: { precio: number; costo: number; dias: number; reglas: ReglaOferta[] }): Sugerencia {
  const regla = p.dias < 0 ? null : reglaPara(p.dias, p.reglas);
  const descuento = regla?.descuento ?? 0;
  const precioSugerido = redondear(p.precio * (1 - descuento / 100));
  return { descuento, precioSugerido, bajoCosto: precioSugerido < p.costo, margen: redondear(precioSugerido - p.costo), regla };
}

/** Valida una regla del editor: días entre 1 y 365, descuento entre 0 y 90 %, sin días repetidos. */
export function validarRegla(r: { dias: string; descuento: string }, otras: ReglaOferta[]): { dias?: string; descuento?: string } {
  const e: { dias?: string; descuento?: string } = {};
  const dias = Number(r.dias);
  const descuento = Number(r.descuento.replace(',', '.'));
  if (!r.dias.trim()) e.dias = 'Completa este campo';
  else if (!Number.isInteger(dias) || dias < 1 || dias > 365) e.dias = 'Usa un número de 1 a 365';
  else if (otras.some((o) => o.dias === dias)) e.dias = 'Ya hay una regla con esos días';
  if (!r.descuento.trim()) e.descuento = 'Completa este campo';
  else if (!Number.isFinite(descuento) || descuento < 0 || descuento > 90) e.descuento = 'Usa un porcentaje de 0 a 90';
  return e;
}

// ───────────────────────── Pérdidas evitadas (HU-06) ─────────────────────────

export type VentaLote = { fecha: string; cantidad: number; precio: number; costo: number; vence: string | null };
export type BajaReporte = { fecha: string; cantidad: number; costo: number; motivo: string };

export type Reporte = {
  /** Lo vendido de lotes que ya estaban en alerta. */
  vendidoEnAlerta: number;
  unidadesEnAlerta: number;
  /** Costo de esa mercadería: lo que se habría perdido si no se vendía. */
  perdidaEvitada: number;
  /** Costo de lo que se dio de baja (vencido, dañado). */
  perdido: number;
  unidadesPerdidas: number;
  porMotivo: Record<string, number>;
  /** Ventas de lotes con vencimiento hechas antes de entrar en alerta (no cuentan, RP-06). */
  ventasAnteriores: number;
};

/** Fecha desde la que un lote está en alerta. */
export const alertaDesde = (vence: string, diasAlerta: number) => sumarDias(vence, -diasAlerta);

/** Reporte de un mes (AAAA-MM). RP-06: una venta anterior a la alerta no cuenta como pérdida evitada. */
export function reportePerdidas(d: { ventas: VentaLote[]; bajas: BajaReporte[]; mes: string; diasAlerta: number }): Reporte {
  const r: Reporte = { vendidoEnAlerta: 0, unidadesEnAlerta: 0, perdidaEvitada: 0, perdido: 0, unidadesPerdidas: 0, porMotivo: {}, ventasAnteriores: 0 };
  for (const v of d.ventas) {
    const dia = v.fecha.slice(0, 10);
    if (!dia.startsWith(d.mes) || !v.vence) continue;
    if (dia < alertaDesde(v.vence, d.diasAlerta)) {
      r.ventasAnteriores++;
      continue;
    }
    r.vendidoEnAlerta += v.cantidad * v.precio;
    r.unidadesEnAlerta += v.cantidad;
    r.perdidaEvitada += v.cantidad * v.costo;
  }
  for (const b of d.bajas) {
    if (!b.fecha.startsWith(d.mes)) continue;
    const monto = b.cantidad * b.costo;
    r.perdido += monto;
    r.unidadesPerdidas += b.cantidad;
    r.porMotivo[b.motivo] = redondear((r.porMotivo[b.motivo] ?? 0) + monto);
  }
  r.vendidoEnAlerta = redondear(r.vendidoEnAlerta);
  r.perdidaEvitada = redondear(r.perdidaEvitada);
  r.perdido = redondear(r.perdido);
  return r;
}

// ───────────────────────── Cierre diario ─────────────────────────

/** Diferencia entre el efectivo contado y lo vendido (positiva si sobra). */
export const diferenciaCierre = (vendido: number, efectivo: number) => redondear(efectivo - vendido);
