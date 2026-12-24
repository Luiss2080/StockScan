import { useState } from 'react';

/**
 * Ejecuta `accion` durante el render cuando cambia `clave` (patrón de React «ajustar el estado al cambiar una
 * prop»), en vez de un efecto que llama a setState y provoca un render de más.
 */
export function useAlCambiar(clave: string, accion: () => void) {
  const [anterior, setAnterior] = useState(clave);
  if (anterior !== clave) {
    setAnterior(clave);
    accion();
  }
}
