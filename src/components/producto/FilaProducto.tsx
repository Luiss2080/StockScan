import { Ionicons } from '@expo/vector-icons';
import { Image, View } from 'react-native';

import type { Producto } from '../../db/productos';
import { bs, hoyISO, numero } from '../../lib/format';
import { imagenCategoria } from '../../ui/imagenes';
import { usePaleta } from '../../ui/paleta';
import { estadoLote } from '../lotes/tonos';
import { Text } from '../Texto';
import { Insignia, Pulsa } from '../ui';

type Props = { producto: Producto; onPress: () => void; onLongPress?: () => void; derecha?: React.ReactNode; diasAlerta?: number };

/** Fila de producto: imagen de su categoría, nombre, código, stock y el vencimiento más próximo. */
export function FilaProducto({ producto: p, onPress, onLongPress, derecha, diasAlerta }: Props) {
  const pal = usePaleta();
  const bajo = p.minimo > 0 && p.stock <= p.minimo;
  const vence = p.proximo ? estadoLote(p.proximo, 1, hoyISO(), diasAlerta) : null;
  return (
    <Pulsa onPress={onPress} onLongPress={onLongPress} accessibilityLabel={`${p.nombre}, stock ${numero(p.stock)}`} className="min-h-[64px] flex-row items-center gap-m py-s">
      <View className="h-[52px] w-[52px] items-center justify-center rounded-icono bg-marca-suave">
        <Image source={imagenCategoria(p.categoria)} style={{ width: 42, height: 42 }} resizeMode="contain" accessibilityIgnoresInvertColors />
      </View>
      <View className="flex-1 gap-[3px]">
        <View className="flex-row items-center gap-[6px]">
          <Text className="flex-shrink font-extra text-[15px] text-tinta" numberOfLines={1}>
            {p.nombre}
          </Text>
          {p.favorito ? <Ionicons name="star" size={14} color={pal.aviso} accessibilityLabel="Favorito" /> : null}
        </View>
        <Text className="text-[12.5px] text-gris" numberOfLines={1}>
          {p.codigo ?? 'Sin código'} · {bs(p.precio)}
        </Text>
        <View className="flex-row flex-wrap gap-[6px]">
          {p.stock === 0 ? <Insignia texto="Sin stock" tono="peligro" icono="close-circle" /> : bajo ? <Insignia texto="Por agotarse" tono="aviso" icono="trending-down" /> : null}
          {vence && vence.tono !== 'exito' ? <Insignia texto={vence.texto} tono={vence.tono} icono="alarm" /> : null}
        </View>
      </View>
      {derecha ?? (
        <View className="items-end">
          <Text className={`font-extra text-[18px] ${p.stock === 0 ? 'text-peligro dark:text-peligro-claro' : 'text-tinta'}`}>{numero(p.stock)}</Text>
          <Text className="text-[11.5px] text-gris">en stock</Text>
        </View>
      )}
    </Pulsa>
  );
}
