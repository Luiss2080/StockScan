/** Roles y permisos. El dueño administra el negocio; el encargado atiende el mostrador y el depósito. */
export type Rol = 'dueno' | 'encargado';

export type Accion =
  | 'escanear'
  | 'vender'
  | 'cargar_entrada'
  | 'ver_productos'
  | 'alta_producto'
  | 'editar_producto'
  | 'borrar_producto'
  | 'registrar_baja'
  | 'aplicar_oferta'
  | 'reglas_oferta'
  | 'reporte'
  | 'cierre'
  | 'configurar'
  | 'usuarios'
  | 'respaldo';

const PERMISOS: Record<Rol, readonly Accion[]> = {
  dueno: ['escanear', 'vender', 'cargar_entrada', 'ver_productos', 'alta_producto', 'editar_producto', 'borrar_producto', 'registrar_baja', 'aplicar_oferta', 'reglas_oferta', 'reporte', 'cierre', 'configurar', 'usuarios', 'respaldo'],
  encargado: ['escanear', 'vender', 'cargar_entrada', 'ver_productos', 'alta_producto', 'registrar_baja', 'cierre'],
};

export function puede(rol: Rol | null | undefined, accion: Accion): boolean {
  return !!rol && PERMISOS[rol].includes(accion);
}

export const NOMBRE_ROL: Record<Rol, string> = { dueno: 'Dueño', encargado: 'Encargado' };

export const esRol = (valor: string): valor is Rol => valor === 'dueno' || valor === 'encargado';

/** Usuario: letras, números, punto, guion o guion bajo; de 3 a 30 caracteres. */
export function validarUsuario(usuario: string): string | null {
  const limpio = usuario.trim();
  if (!limpio) return 'Completa este campo';
  if (limpio.length < 3) return 'Usa al menos 3 caracteres';
  if (limpio.length > 30) return 'Usa como máximo 30 caracteres';
  if (!/^[a-z0-9._-]+$/i.test(limpio)) return 'Solo letras, números, punto, guion o guion bajo (sin espacios ni tildes)';
  return null;
}

export const CLAVE_MIN = 6;

export function validarClave(clave: string): string | null {
  if (!clave) return 'Completa este campo';
  if (clave.length < CLAVE_MIN) return `Usa al menos ${CLAVE_MIN} caracteres`;
  return null;
}
