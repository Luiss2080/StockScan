import { Ionicons } from '@expo/vector-icons';
import { Image, View } from 'react-native';

import type { Producto } from '../../db/productos';
import { bs } from '../../lib/format';
import type { Asignacion } from '../../lib/inventario';
import { imagenCategoria } from '../../ui/imagenes';
import { usePaleta } from '../../ui/paleta';
import { Text } from '../Texto';
import { Pulsa } from '../ui';

export type ItemCarrito = { producto: Producto; cantidad: number; asignaciones: Asignacion[]; disponible: number; total: number };

type Props = { item: ItemCarrito; onCambiar: (cantidad: number) => void };

/** Producto en la venta: cantidad con botones, precio por lote (oferta incluida) y subtotal. */
export function FilaCarrito({ item, onCambiar }: Props) {
  const pal = usePaleta();
  const { producto: p, cantidad, asignaciones, disponible, total } = item;
  const conOferta = asignaciones.some((a) => a.precio !== p.precio);
  const boton = (icono: 'remove' | 'add' | 'trash-outline', etiqueta: string, accion: () => void, apagado = false) => (
    <Pulsa onPress={accion} disabled={apagado} accessibilityLabel={etiqueta} className={`h-[44px] w-[44px] items-center justify-center rounded-pildora ${icono === 'trash-outline' ? 'bg-peligro-suave' : 'bg-marca-suave'} ${apagado ? 'opacity-40' : ''}`}>
      <Ionicons name={icono} size={20} color={icono === 'trash-outline' ? pal.peligro : pal.acento} />
    </Pulsa>
  );
  return (
    <View className="flex-row items-center gap-m py-s">
      <Image source={imagenCategoria(p.categoria)} style={{ width: 44, height: 44 }} resizeMode="contain" accessibilityIgnoresInvertColors />
      <View className="flex-1 gap-[2px]">
        <Text className="font-extra text-[14.5px] text-tinta" numberOfLines={1}>
          {p.nombre}
        </Text>
        <Text className="text-[12.5px] text-gris" numberOfLines={2}>
          {asignaciones.map((a) => `${a.cantidad} × ${bs(a.precio)}`).join(' + ')}
          {conOferta ? ' · con oferta' : ''} · hay {disponible}
        </Text>
        <Text className="font-extra text-[14px] text-acento">{bs(total)}</Text>
      </View>
      <View className="flex-row items-center gap-xs">
        {cantidad === 1 ? boton('trash-outline', `Quitar ${p.nombre}`, () => onCambiar(0)) : boton('remove', 'Una menos', () => onCambiar(cantidad - 1))}
        <Text className="min-w-[28px] text-center font-extra text-[16px] text-tinta">{cantidad}</Text>
        {boton('add', 'Una más', () => onCambiar(cantidad + 1), cantidad >= disponible)}
      </View>
    </View>
  );
}
