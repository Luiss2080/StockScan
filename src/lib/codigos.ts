/**
 * Códigos de barras (HU-01): limpieza, validación del dígito de control de EAN-8, UPC-A y EAN-13,
 * y códigos internos para productos sin código impreso. RP-01: siempre se puede escribir el código.
 */

/** Tipos que lee el escáner de la cámara. */
export const TIPOS_CODIGO = ['ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'code39'] as const;

export const MENSAJE_SIN_CAMARA = 'Sin permiso de cámara se puede escribir el código';

/** Quita espacios y guiones de lo leído o escrito. */
export function limpiarCodigo(texto: string): string {
  return texto.trim().replace(/[\s-]+/g, '').toUpperCase();
}

/** Dígito de control GS1 de los dígitos dados (sin el de control). */
export function digitoControl(digitos: string): number {
  let suma = 0;
  for (let i = 0; i < digitos.length; i++) {
    const n = Number(digitos[digitos.length - 1 - i]);
    suma += i % 2 === 0 ? n * 3 : n;
  }
  return (10 - (suma % 10)) % 10;
}

/** Completa un código GS1 con su dígito de control (para los datos de demostración y los internos). */
export const conControl = (digitos: string) => `${digitos}${digitoControl(digitos)}`;

/** Explica qué está mal en un código, o null si sirve. */
export function validarCodigo(texto: string): string | null {
  const c = limpiarCodigo(texto);
  if (!c) return 'Escribe o escanea el código';
  if (c.length < 4) return 'El código es muy corto (mínimo 4 caracteres)';
  if (c.length > 32) return 'El código es muy largo (máximo 32 caracteres)';
  if (!/^[A-Z0-9.]+$/.test(c)) return 'Solo letras sin tilde, números y punto';
  if (/^\d+$/.test(c) && [8, 12, 13].includes(c.length) && digitoControl(c.slice(0, -1)) !== Number(c.slice(-1))) {
    return 'El último dígito no coincide: revisa que esté bien escrito';
  }
  return null;
}

/** Código interno para un producto sin código impreso: 200 + número correlativo + control (rango de uso interno GS1). */
export function codigoInterno(correlativo: number): string {
  return conControl(`200${String(correlativo).padStart(9, '0')}`);
}

/** Escapa un valor para CSV (separador «;» para que Excel en español lo abra en columnas). */
export function celdaCsv(valor: string | number | null | undefined): string {
  const t = valor == null ? '' : typeof valor === 'number' ? String(valor).replace('.', ',') : valor;
  return /[;"\n\r]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
}

export function filasCsv(encabezado: string[], filas: (string | number | null | undefined)[][]): string {
  return '\uFEFF' + [encabezado, ...filas].map((f) => f.map(celdaCsv).join(';')).join('\r\n');
}
