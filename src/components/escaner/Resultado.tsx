import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Animated, Image, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Producto } from '../../db/productos';
import { bs, hoyISO, numero } from '../../lib/format';
import { nombreCategoria } from '../../lib/producto';
import { imagenCategoria } from '../../ui/imagenes';
import { estadoLote } from '../lotes/tonos';
import { Text } from '../Texto';
import { BotonDegradado, Insignia, Pulsa, useReducirMovimiento } from '../ui';

/** Fondo de cada resultado: encontrado (turquesa profundo) o código nuevo (ámbar oscuro). */
const FONDO = { encontrado: '#115E59', nuevo: '#92400E' } as const;

type Props = { codigo: string; producto: Producto | null; puedeAlta: boolean; onFicha: () => void; onVender: () => void; onEntrada: () => void; onAlta: () => void; onSiguiente: () => void };

/** Resultado de la lectura (HU-01): se abre la ficha del producto o el alta con el código cargado. */
export function Resultado({ codigo, producto: p, puedeAlta, onFicha, onVender, onEntrada, onAlta, onSiguiente }: Props) {
  const { top, bottom } = useSafeAreaInsets();
  const reducir = useReducirMovimiento();
  const [escala] = useState(() => new Animated.Value(reducir ? 1 : 0.6));
  useEffect(() => {
    if (!reducir) Animated.spring(escala, { toValue: 1, friction: 5, tension: 120, useNativeDriver: true }).start();
  }, [escala, reducir]);
  const fondo = p ? FONDO.encontrado : FONDO.nuevo;
  const vence = p?.proximo ? estadoLote(p.proximo, 1, hoyISO()) : null;

  return (
    <View className="absolute inset-0 z-[10] items-center justify-center px-xl" style={{ backgroundColor: fondo, paddingTop: top + 16, paddingBottom: bottom + 16 }} accessibilityLiveRegion="assertive" accessibilityViewIsModal>
      <View className="w-full max-w-hoja flex-1 items-center justify-center gap-l">
        <Animated.View style={{ transform: [{ scale: escala }] }} className="h-[124px] w-[124px] items-center justify-center rounded-pildora bg-white/20">
          {p ? <Image source={imagenCategoria(p.categoria)} style={{ width: 96, height: 96 }} resizeMode="contain" accessibilityIgnoresInvertColors /> : <Ionicons name="add-circle" size={88} color="#FFFFFF" />}
        </Animated.View>
        <Text accessibilityRole="header" className="text-center font-extra text-[28px] leading-[34px] text-white">
          {p ? p.nombre : 'Producto nuevo'}
        </Text>
        <Text className="font-extra text-[15px] text-white/90">Código {codigo}</Text>
        {p ? (
          <View className="w-full flex-row gap-s">
            <View className="flex-1 items-center rounded-boton bg-black/20 px-s py-s">
              <Text className="text-[12px] text-white/85">Stock</Text>
              <Text className="font-extra text-[22px] text-white">{numero(p.stock)}</Text>
            </View>
            <View className="flex-1 items-center rounded-boton bg-black/20 px-s py-s">
              <Text className="text-[12px] text-white/85">Precio</Text>
              <Text className="font-extra text-[18px] text-white">{bs(p.precio)}</Text>
            </View>
            <View className="flex-1 items-center rounded-boton bg-black/20 px-s py-s">
              <Text className="text-[12px] text-white/85">Categoría</Text>
              <Text className="font-extra text-[14px] text-white" numberOfLines={1}>
                {nombreCategoria(p.categoria)}
              </Text>
            </View>
          </View>
        ) : (
          <Text className="text-center text-[16px] leading-[23px] text-white">Este código todavía no está en tu inventario. {puedeAlta ? 'Cárgalo ahora: el código ya queda escrito.' : 'Pídele al dueño que lo dé de alta.'}</Text>
        )}
        {vence && vence.tono !== 'exito' ? <Insignia texto={`Lote más próximo: ${vence.texto.toLowerCase()}`} tono={vence.tono} icono="alarm" /> : null}
      </View>
      <View className="w-full max-w-hoja gap-m">
        {p ? (
          <>
            <BotonDegradado texto="Ver ficha" icono="cube-outline" onPress={onFicha} />
            <View className="flex-row gap-m">
              <BotonDegradado texto="Vender" icono="cart-outline" variante="contorno" onPress={onVender} className="flex-1" />
              <BotonDegradado texto="Entrada" icono="add-circle-outline" variante="contorno" onPress={onEntrada} className="flex-1" />
            </View>
          </>
        ) : puedeAlta ? (
          <BotonDegradado texto="Dar de alta" icono="add-circle-outline" onPress={onAlta} />
        ) : null}
        <Pulsa onPress={onSiguiente} accessibilityLabel="Leer otro código" className="min-h-[52px] flex-row items-center justify-center gap-s rounded-boton bg-white">
          <Ionicons name="scan" size={22} color={fondo} />
          <Text className="font-extra text-[16px]" style={{ color: fondo }}>
            Leer otro código
          </Text>
        </Pulsa>
      </View>
    </View>
  );
}
