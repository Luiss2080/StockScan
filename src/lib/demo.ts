/** Cuentas y catálogo de demostración (ficticios, sin marcas reales). */
import type { Ionicons } from '@expo/vector-icons';

import { conControl } from './codigos';
import type { Categoria } from './producto';
import type { Rol } from './roles';

export type CuentaDemoDatos = {
  usuario: string;
  clave: string;
  nombre: string;
  rol: Rol;
  organizacion: string;
  turno?: string;
  /** Texto corto del chip de acceso rápido. */
  etiqueta: string;
  detalle: string;
  icono: keyof typeof Ionicons.glyphMap;
};

export const CLAVE_DEMO = 'stock123';

export const CUENTAS_DEMO: CuentaDemoDatos[] = [
  { usuario: 'rosa', clave: CLAVE_DEMO, nombre: 'Rosa Justiniano', rol: 'dueno', organizacion: 'demo', etiqueta: 'Rosa', detalle: 'Dueña', icono: 'storefront' },
  { usuario: 'diego', clave: CLAVE_DEMO, nombre: 'Diego Vaca', rol: 'encargado', organizacion: 'demo', turno: 'Turno mañana', etiqueta: 'Diego', detalle: 'Encargado', icono: 'barcode' },
  { usuario: 'carla', clave: CLAVE_DEMO, nombre: 'Carla Rivero', rol: 'dueno', organizacion: 'vacia', etiqueta: 'Carla', detalle: 'Sin productos', icono: 'sparkles' },
];

/** Nombre de cada negocio de demostración. */
export const ORGANIZACIONES_DEMO: Record<string, string> = { demo: 'Minimarket Los Tajibos', vacia: 'Farmacia San Roque' };

/** Generador repetible (misma semilla, mismos datos) para que las capturas no cambien. */
export function aleatorio(semilla: number): () => number {
  let s = semilla >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

/**
 * Lote de ejemplo: `vence` en días desde hoy (null = no vence), `hace` = días desde que entró,
 * `vendidas` = cuántas se vendieron (repartidas en el tiempo), `baja` = unidades dadas de baja.
 */
export type LoteDemo = { cantidad: number; vence: number | null; hace: number; vendidas: number; baja?: number; oferta?: boolean };
export type ProductoDemo = { codigo: string; nombre: string; categoria: Categoria; costo: number; precio: number; minimo: number; alta: number; favorito?: boolean; lotes: LoteDemo[] };

/** Prefijo 779 + correlativo: códigos EAN-13 con dígito de control válido, pero inventados. */
const ean = (n: number) => conControl(`7790001${String(n).padStart(5, '0')}`);

export const PRODUCTOS_DEMO: ProductoDemo[] = [
  { codigo: ean(1), nombre: 'Leche entera 1 L', categoria: 'lacteos', costo: 6.2, precio: 8, minimo: 12, alta: 120, favorito: true, lotes: [{ cantidad: 24, vence: 5, hace: 20, vendidas: 14 }, { cantidad: 36, vence: 26, hace: 6, vendidas: 4 }] },
  { codigo: ean(2), nombre: 'Yogur bebible frutilla 1 L', categoria: 'lacteos', costo: 9.5, precio: 13, minimo: 6, alta: 90, lotes: [{ cantidad: 18, vence: 3, hace: 25, vendidas: 9, oferta: true }] },
  { codigo: ean(3), nombre: 'Queso fresco 500 g', categoria: 'lacteos', costo: 22, precio: 30, minimo: 4, alta: 80, lotes: [{ cantidad: 10, vence: -2, hace: 30, vendidas: 6 }, { cantidad: 8, vence: 12, hace: 4, vendidas: 2 }] },
  { codigo: ean(4), nombre: 'Arroz grano largo 1 kg', categoria: 'abarrotes', costo: 8.5, precio: 11, minimo: 10, alta: 200, favorito: true, lotes: [{ cantidad: 50, vence: 240, hace: 40, vendidas: 31 }] },
  { codigo: ean(5), nombre: 'Aceite vegetal 900 ml', categoria: 'abarrotes', costo: 12, precio: 15.5, minimo: 8, alta: 200, lotes: [{ cantidad: 30, vence: 300, hace: 35, vendidas: 21 }] },
  { codigo: ean(6), nombre: 'Fideo tallarín 400 g', categoria: 'abarrotes', costo: 4.2, precio: 6, minimo: 10, alta: 150, lotes: [{ cantidad: 40, vence: 180, hace: 50, vendidas: 33 }] },
  { codigo: ean(7), nombre: 'Azúcar morena 1 kg', categoria: 'abarrotes', costo: 6.8, precio: 9, minimo: 10, alta: 150, lotes: [{ cantidad: 30, vence: null, hace: 60, vendidas: 22 }] },
  { codigo: ean(8), nombre: 'Gaseosa cola 2 L', categoria: 'bebidas', costo: 9, precio: 12, minimo: 12, alta: 150, favorito: true, lotes: [{ cantidad: 48, vence: 70, hace: 15, vendidas: 39 }] },
  { codigo: ean(9), nombre: 'Agua sin gas 2 L', categoria: 'bebidas', costo: 4.5, precio: 7, minimo: 12, alta: 150, lotes: [{ cantidad: 36, vence: 200, hace: 18, vendidas: 30 }] },
  { codigo: ean(10), nombre: 'Jugo de durazno 1 L', categoria: 'bebidas', costo: 7.5, precio: 10, minimo: 6, alta: 100, lotes: [{ cantidad: 20, vence: 9, hace: 40, vendidas: 7 }] },
  { codigo: ean(11), nombre: 'Detergente en polvo 800 g', categoria: 'limpieza', costo: 14, precio: 19, minimo: 4, alta: 180, lotes: [{ cantidad: 15, vence: null, hace: 120, vendidas: 0 }] },
  { codigo: ean(12), nombre: 'Lavavajillas limón 500 ml', categoria: 'limpieza', costo: 8, precio: 11.5, minimo: 4, alta: 150, lotes: [{ cantidad: 20, vence: null, hace: 70, vendidas: 12 }] },
  { codigo: ean(13), nombre: 'Lavandina 1 L', categoria: 'limpieza', costo: 5, precio: 7.5, minimo: 6, alta: 150, lotes: [{ cantidad: 12, vence: 400, hace: 95, vendidas: 0 }] },
  { codigo: ean(14), nombre: 'Paracetamol 500 mg x 10', categoria: 'farmacia', costo: 3.5, precio: 6, minimo: 10, alta: 160, lotes: [{ cantidad: 40, vence: 14, hace: 60, vendidas: 18 }, { cantidad: 30, vence: 365, hace: 10, vendidas: 0 }] },
  { codigo: ean(15), nombre: 'Alcohol en gel 250 ml', categoria: 'farmacia', costo: 9, precio: 14, minimo: 5, alta: 200, lotes: [{ cantidad: 18, vence: 500, hace: 110, vendidas: 0 }] },
  { codigo: ean(16), nombre: 'Sales de rehidratación', categoria: 'farmacia', costo: 2.8, precio: 5, minimo: 10, alta: 140, lotes: [{ cantidad: 25, vence: -6, hace: 90, vendidas: 13, baja: 4 }, { cantidad: 20, vence: 28, hace: 12, vendidas: 3 }] },
  { codigo: ean(17), nombre: 'Champú manzanilla 400 ml', categoria: 'cuidado', costo: 16, precio: 22, minimo: 3, alta: 160, lotes: [{ cantidad: 10, vence: 600, hace: 100, vendidas: 0 }] },
  { codigo: ean(18), nombre: 'Pasta dental menta 90 g', categoria: 'cuidado', costo: 7, precio: 10, minimo: 6, alta: 160, lotes: [{ cantidad: 24, vence: 420, hace: 45, vendidas: 19 }] },
  { codigo: ean(19), nombre: 'Papas fritas clásicas 150 g', categoria: 'snacks', costo: 6, precio: 9, minimo: 8, alta: 120, lotes: [{ cantidad: 30, vence: 11, hace: 35, vendidas: 18 }] },
  { codigo: ean(20), nombre: 'Galletas de chocolate 300 g', categoria: 'snacks', costo: 5.5, precio: 8, minimo: 8, alta: 120, favorito: true, lotes: [{ cantidad: 36, vence: 45, hace: 20, vendidas: 30 }] },
  { codigo: ean(21), nombre: 'Pan molde integral', categoria: 'abarrotes', costo: 10, precio: 14, minimo: 4, alta: 60, lotes: [{ cantidad: 12, vence: 2, hace: 4, vendidas: 5, oferta: true }] },
  { codigo: ean(22), nombre: 'Velas aromáticas x 6', categoria: 'otros', costo: 12, precio: 18, minimo: 2, alta: 150, lotes: [{ cantidad: 8, vence: null, hace: 130, vendidas: 0 }] },
  { codigo: ean(23), nombre: 'Pilas AA x 4', categoria: 'otros', costo: 11, precio: 16, minimo: 4, alta: 10, lotes: [{ cantidad: 12, vence: 900, hace: 8, vendidas: 0 }] },
];
