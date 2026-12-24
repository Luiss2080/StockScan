import { Ionicons } from '@expo/vector-icons';
import { useCameraPermissions } from 'expo-camera';
import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useRef, useState } from 'react';
import { Image, Platform, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSesion } from '../src/auth';
import { Manual } from '../src/components/escaner/Manual';
import { Resultado } from '../src/components/escaner/Resultado';
import { useRespuesta } from '../src/components/escaner/useRespuesta';
import { Visor } from '../src/components/escaner/Visor';
import { Text } from '../src/components/Texto';
import { BotonDegradado } from '../src/components/ui';
import { buscarPorCodigo, type Producto } from '../src/db/productos';
import { limpiarCodigo, MENSAJE_SIN_CAMARA } from '../src/lib/codigos';
import { useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';

const enWeb = Platform.OS === 'web';

/**
 * Escáner de códigos de barras (HU-01) con sonido y vibración. Al leer abre la ficha o el alta con el
 * código cargado. `para=alta` devuelve el código al formulario; `para=venta` lo agrega a la venta.
 * RP-01: sin permiso de cámara (o en la web) se escribe el código.
 */
export default function Escaner() {
  const db = useSQLiteContext();
  const { puede } = useSesion();
  const params = useLocalSearchParams<{ para?: 'alta' | 'venta'; id?: string }>();
  const responder = useRespuesta();
  const { top, bottom } = useSafeAreaInsets();
  const { ancho, alto } = useDiseno();
  const [permiso, pedirPermiso] = useCameraPermissions();
  const [manual, setManual] = useState(enWeb);
  const [linterna, setLinterna] = useState(false);
  const [lectura, setLectura] = useState<{ codigo: string; producto: Producto | null } | null>(null);
  const ocupado = useRef(false);

  const siguiente = useCallback(() => {
    setLectura(null);
    // Pausa corta: el mismo código sigue frente a la cámara un instante.
    setTimeout(() => (ocupado.current = false), 700);
  }, []);

  async function leer(texto: string) {
    const codigo = limpiarCodigo(texto);
    if (!codigo || ocupado.current) return;
    ocupado.current = true;
    if (params.para === 'alta') {
      responder('exito');
      router.navigate({ pathname: '/nuevo', params: { codigo, ...(params.id ? { id: params.id } : {}) } });
      return;
    }
    if (params.para === 'venta') {
      responder('exito');
      router.navigate({ pathname: '/vender', params: { codigo, t: String(Date.now()) } });
      return;
    }
    try {
      const producto = await buscarPorCodigo(db, codigo);
      responder(producto ? 'exito' : 'marca');
      setLectura({ codigo, producto });
    } catch (e) {
      console.error(e);
      responder('alerta');
      ocupado.current = false;
    }
  }

  const volver = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const camaraLista = !enWeb && !manual && permiso?.granted;
  const lado = Math.min(ancho * 0.82, 380);
  const titulo = params.para === 'alta' ? 'Código para el alta' : params.para === 'venta' ? 'Agregar a la venta' : 'Escanear producto';

  return (
    <View className="flex-1 bg-noche-fondo">
      {camaraLista ? <Visor activo={!lectura} linterna={linterna} onLeer={(t) => void leer(t)} lado={lado} /> : null}

      <View className="z-[2] w-full max-w-contenido flex-row items-center gap-s self-center px-l" style={{ paddingTop: top + 10 }}>
        <Pressable onPress={volver} accessibilityRole="button" accessibilityLabel="Volver" className="h-[46px] w-[46px] items-center justify-center rounded-pildora bg-black/45">
          <Ionicons name="chevron-back" size={24} color="#FFFFFF" />
        </Pressable>
        <View className="flex-1">
          <Text className="font-extra text-[16px] text-white" numberOfLines={1}>
            {titulo}
          </Text>
          <Text className="text-[12.5px] text-white/80">Sin conexión: busca en el inventario del teléfono</Text>
        </View>
        {camaraLista ? (
          <Pressable onPress={() => setLinterna((v) => !v)} accessibilityRole="switch" accessibilityState={{ checked: linterna }} accessibilityLabel="Linterna" className="h-[46px] w-[46px] items-center justify-center rounded-pildora bg-black/45">
            <Ionicons name={linterna ? 'flashlight' : 'flashlight-outline'} size={22} color="#FFFFFF" />
          </Pressable>
        ) : null}
      </View>

      <View className="z-[2] flex-1 items-center justify-center px-l" style={{ minHeight: alto * 0.5 }}>
        {camaraLista ? null : !enWeb && !manual && permiso && !permiso.granted ? (
          <View className="w-full max-w-hoja items-center gap-m rounded-tarjeta bg-superficie p-xl">
            <Image source={imagenes.ilustraciones.sinCamara} style={{ width: 150, height: 150 }} resizeMode="contain" accessibilityIgnoresInvertColors />
            <Text className="text-center font-extra text-[18px] text-tinta">Permite la cámara para leer los códigos</Text>
            <Text className="text-center text-[14px] text-gris">{MENSAJE_SIN_CAMARA}: funciona igual, sin conexión.</Text>
            <BotonDegradado texto="Permitir cámara" icono="camera-outline" onPress={() => void pedirPermiso()} className="w-full" />
            <BotonDegradado texto="Escribir código" icono="keypad-outline" variante="contorno" onPress={() => setManual(true)} className="w-full" />
          </View>
        ) : manual ? (
          <Manual onLeer={(t) => void leer(t)} onCamara={enWeb ? undefined : () => setManual(false)} sinPermiso={!enWeb && !!permiso && !permiso.granted} />
        ) : null}
      </View>

      {!enWeb && camaraLista ? (
        <View className="z-[2] w-full max-w-hoja flex-row justify-center self-center px-l" style={{ paddingBottom: bottom + 14 }}>
          <Pressable onPress={() => setManual(true)} accessibilityRole="button" accessibilityLabel="Escribir código" className="min-h-[52px] flex-row items-center gap-s rounded-pildora bg-black/55 px-xl">
            <Ionicons name="keypad-outline" size={20} color="#FFFFFF" />
            <Text className="font-extra text-[14.5px] text-white">Escribir el código</Text>
          </Pressable>
        </View>
      ) : null}

      {lectura ? (
        <Resultado
          codigo={lectura.codigo}
          producto={lectura.producto}
          puedeAlta={puede('alta_producto')}
          onFicha={() => router.replace(`/detalle/${lectura.producto!.id}`)}
          onVender={() => router.replace(`/vender?producto=${lectura.producto!.id}`)}
          onEntrada={() => router.replace(`/detalle/${lectura.producto!.id}?accion=entrada`)}
          onAlta={() => router.replace(`/nuevo?codigo=${encodeURIComponent(lectura.codigo)}`)}
          onSiguiente={siguiente}
        />
      ) : null}
    </View>
  );
}
