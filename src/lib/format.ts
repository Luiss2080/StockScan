/** Número entero con separador de miles: 1234 -> "1.234". */
export function numero(valor: number): string {
  const r = Math.round(valor);
  return `${r < 0 ? '-' : ''}${String(Math.abs(r)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
}

/** Porcentaje entero de una parte sobre el total (0 si el total es 0). */
export function porcentaje(parte: number, total: number): number {
  return total > 0 ? Math.round((parte / total) * 100) : 0;
}

/** Fecha local en formato AAAA-MM-DD (sin desfase de zona horaria). */
/** Fecha y hora local sin zona ("2026-12-24T20:15:00.000"): el día de `substr(fecha, 1, 10)` es el del negocio. */
export function marcaLocal(fecha: Date = new Date()): string {
  const d = new Date(fecha.getTime() - fecha.getTimezoneOffset() * 60000);
  return d.toISOString().slice(0, 23);
}

export function hoyISO(fecha: Date = new Date()): string {
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${fecha.getFullYear()}-${mes}-${dia}`;
}

/** Hora local HH:MM. */
export function horaActual(fecha: Date = new Date()): string {
  return `${String(fecha.getHours()).padStart(2, '0')}:${String(fecha.getMinutes()).padStart(2, '0')}`;
}

/** Iniciales para avatares: «María Fernanda Rojas» -> «MR». */
export function iniciales(nombre: string): string {
  const partes = nombre.trim().split(/\s+/).filter(Boolean);
  if (!partes.length) return '?';
  const primera = partes[0].charAt(0);
  const ultima = partes.length > 1 ? partes[partes.length - 1].charAt(0) : '';
  return (primera + ultima).toUpperCase();
}

/** Monto en bolivianos con dos decimales: 1234.5 -> «Bs 1.234,50». */
export function bs(valor: number): string {
  const negativo = valor < 0;
  const [entero, dec] = Math.abs(Math.round(valor * 100) / 100).toFixed(2).split('.');
  return `${negativo ? '-' : ''}Bs ${entero.replace(/\B(?=(\d{3})+(?!\d))/g, '.')},${dec}`;
}

/** Número de unidades sin decimales innecesarios. */
export const unidades = (n: number) => `${numero(n)} ${Math.round(n) === 1 ? 'unidad' : 'unidades'}`;
