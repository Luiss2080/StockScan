/** Categorías, formulario del producto y del lote: validación pura (RB-01, RB-02, RB-03). */
import { limpiarCodigo, validarCodigo } from './codigos';

export const CATEGORIAS = ['abarrotes', 'bebidas', 'lacteos', 'limpieza', 'farmacia', 'cuidado', 'snacks', 'otros'] as const;
export type Categoria = (typeof CATEGORIAS)[number];

export const NOMBRE_CATEGORIA: Record<Categoria, string> = {
  abarrotes: 'Abarrotes',
  bebidas: 'Bebidas',
  lacteos: 'Lácteos',
  limpieza: 'Limpieza',
  farmacia: 'Farmacia',
  cuidado: 'Cuidado personal',
  snacks: 'Snacks',
  otros: 'Otros',
};

export const esCategoria = (c: string | null | undefined): c is Categoria => !!c && (CATEGORIAS as readonly string[]).includes(c);
export const nombreCategoria = (c: string | null | undefined) => (esCategoria(c) ? NOMBRE_CATEGORIA[c] : 'Otros');

/** Convierte «12,50» o «12.5» en número; NaN si no es un número. */
export function aNumero(texto: string): number {
  const t = texto.trim().replace(',', '.');
  return t === '' ? NaN : Number(t);
}

export function fechaValida(texto: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(texto)) return false;
  const f = new Date(`${texto}T00:00:00Z`);
  return !Number.isNaN(f.getTime()) && f.toISOString().startsWith(texto);
}

export type FormProducto = { codigo: string; nombre: string; categoria: string; costo: string; precio: string; minimo: string };
export type DatosProducto = { codigo: string; nombre: string; categoria: Categoria; costo: number; precio: number; minimo: number };
export type ErroresProducto = Partial<Record<keyof FormProducto, string>>;

const monto = (t: string, obligatorio: boolean): string | null => {
  if (!t.trim()) return obligatorio ? 'Completa este campo' : null;
  const n = aNumero(t);
  if (!Number.isFinite(n)) return 'Escribe un número, por ejemplo 12,50';
  if (n < 0) return 'No puede ser negativo';
  if (n > 1_000_000) return 'El monto es demasiado alto';
  return null;
};

/** Valida el producto. El precio menor al costo no bloquea: se avisa en la pantalla. */
export function validarProducto(f: FormProducto): { ok: true; datos: DatosProducto } | { ok: false; errores: ErroresProducto } {
  const e: ErroresProducto = {};
  const errorCodigo = validarCodigo(f.codigo);
  if (errorCodigo) e.codigo = errorCodigo;
  const nombre = f.nombre.trim().replace(/\s+/g, ' ');
  if (!nombre) e.nombre = 'Completa este campo';
  else if (nombre.length < 2) e.nombre = 'Usa al menos 2 caracteres';
  else if (nombre.length > 80) e.nombre = 'Usa como máximo 80 caracteres';
  if (!esCategoria(f.categoria)) e.categoria = 'Elige una categoría';
  const ec = monto(f.costo, true);
  if (ec) e.costo = ec;
  const ep = monto(f.precio, true);
  if (ep) e.precio = ep;
  else if (aNumero(f.precio) === 0) e.precio = 'El precio de venta debe ser mayor a cero';
  if (f.minimo.trim()) {
    const m = aNumero(f.minimo);
    if (!Number.isInteger(m) || m < 0) e.minimo = 'Usa un número entero desde 0';
  }
  if (Object.keys(e).length) return { ok: false, errores: e };
  return {
    ok: true,
    datos: { codigo: limpiarCodigo(f.codigo), nombre, categoria: f.categoria as Categoria, costo: aNumero(f.costo), precio: aNumero(f.precio), minimo: f.minimo.trim() ? aNumero(f.minimo) : 0 },
  };
}

export type FormLote = { cantidad: string; vence: string; costo: string; sinVencimiento: boolean };
export type ErroresLote = Partial<Record<'cantidad' | 'vence' | 'costo', string>>;

/** Entrada de mercadería: cantidad entera positiva, vencimiento obligatorio salvo «no vence». */
export function validarLote(f: FormLote, hoy: string): { ok: true; datos: { cantidad: number; vence: string | null; costo: number } } | { ok: false; errores: ErroresLote } {
  const e: ErroresLote = {};
  const cantidad = aNumero(f.cantidad);
  if (!f.cantidad.trim()) e.cantidad = 'Completa este campo';
  else if (!Number.isInteger(cantidad) || cantidad <= 0) e.cantidad = 'Usa un número entero mayor a cero';
  else if (cantidad > 100000) e.cantidad = 'La cantidad es demasiado alta';
  if (!f.sinVencimiento) {
    if (!f.vence.trim()) e.vence = 'Elige la fecha de vencimiento';
    else if (!fechaValida(f.vence.trim())) e.vence = 'Usa una fecha como 2027-03-31';
    else if (f.vence.trim() < hoy) e.vence = 'Ese lote ya está vencido: no se puede cargar';
  }
  const ec = monto(f.costo, true);
  if (ec) e.costo = ec;
  if (Object.keys(e).length) return { ok: false, errores: e };
  return { ok: true, datos: { cantidad, vence: f.sinVencimiento ? null : f.vence.trim(), costo: aNumero(f.costo) } };
}

export const MOTIVOS_BAJA = ['vencido', 'danado', 'robo', 'consumo', 'otro'] as const;
export type MotivoBaja = (typeof MOTIVOS_BAJA)[number];
export const NOMBRE_MOTIVO: Record<string, string> = { vencido: 'Vencido', danado: 'Dañado', robo: 'Faltante', consumo: 'Consumo interno', otro: 'Otro' };
