import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback } from 'react';

import { useSesion } from '../../auth';
import { alternarFavorito, borrarProducto, type Producto } from '../../db/productos';
import { useDialogos, type OpcionHojaDatos } from '../ui';

/** Menú de acciones de un producto (mantener presionada la fila o el botón de opciones de la ficha). */
export function useAccionesProducto(alCambiar: () => void | Promise<void>, alBorrar?: () => void) {
  const db = useSQLiteContext();
  const { puede } = useSesion();
  const { opciones, confirmar, toast, avisar } = useDialogos();

  const borrar = useCallback(
    async (p: Producto) => {
      const ok = await confirmar({
        titulo: `¿Borrar ${p.nombre}?`,
        mensaje: 'Se borran también sus lotes, entradas, ventas y bajas. Esta acción no se puede deshacer.',
        icono: 'trash-outline',
        textoAceptar: 'Borrar',
        peligro: true,
      });
      if (!ok) return;
      try {
        await borrarProducto(db, p.id);
        toast({ texto: `${p.nombre} borrado`, icono: 'trash' });
        if (alBorrar) alBorrar();
        else await alCambiar();
      } catch {
        void avisar({ titulo: 'No se pudo borrar. Intenta de nuevo.', tipo: 'error' });
      }
    },
    [db, confirmar, toast, avisar, alCambiar, alBorrar],
  );

  return useCallback(
    (p: Producto) => {
      const lista: OpcionHojaDatos[] = [
        { icono: 'cube', texto: 'Ver ficha', detalle: 'Lotes, movimientos y precio', onPress: () => router.push(`/detalle/${p.id}`) },
        { icono: 'cart', texto: 'Vender', detalle: p.stock > 0 ? `Hay ${p.stock} en stock` : 'Sin stock', onPress: () => router.push(`/vender?producto=${p.id}`) },
        { icono: 'add-circle', texto: 'Cargar entrada', detalle: 'Nuevo lote con vencimiento', onPress: () => router.push(`/detalle/${p.id}?accion=entrada`) },
        {
          icono: p.favorito ? 'star' : 'star-outline',
          texto: p.favorito ? 'Quitar de favoritos' : 'Marcar como favorito',
          onPress: async () => {
            const ahora = await alternarFavorito(db, p.id);
            toast({ texto: ahora ? 'Agregado a favoritos' : 'Quitado de favoritos', icono: 'star', accion: { texto: 'Deshacer', onPress: () => void alternarFavorito(db, p.id).then(alCambiar) } });
            await alCambiar();
          },
        },
      ];
      if (puede('editar_producto')) lista.push({ icono: 'create', texto: 'Editar', detalle: 'Nombre, código, precio y mínimo', onPress: () => router.push(`/nuevo?id=${p.id}`) });
      if (puede('borrar_producto')) lista.push({ icono: 'trash', texto: 'Borrar producto', peligro: true, onPress: () => void borrar(p) });
      opciones(p.nombre, lista, p.codigo ?? undefined);
    },
    [db, puede, opciones, toast, alCambiar, borrar],
  );
}
