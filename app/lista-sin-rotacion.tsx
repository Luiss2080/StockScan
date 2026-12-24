import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Image, View } from 'react-native';

import { Text } from '../src/components/Texto';
import { Aparece, Aviso, BarraRanking, Cargando, Chips, ContadorMonto, EncabezadoApp, Hoja, Pantalla, Pulsa, Separador, TituloSeccion } from '../src/components/ui';
import { productosSinRotacion } from '../src/db/reportes';
import { bs, numero } from '../src/lib/format';
import { hace } from '../src/lib/fechas';
import { PERIODOS } from '../src/lib/inventario';
import { imagenCategoria, imagenes } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';
import { espacios } from '../src/ui/tokens';

type Datos = Awaited<ReturnType<typeof productosSinRotacion>>;

/** Lista sin rotación (HU-04): productos sin ventas en el período y su costo inmovilizado. RP-04: los recién cargados no cuentan. */
export default function SinRotacion() {
  const db = useSQLiteContext();
  const pal = usePaleta();
  const [periodo, setPeriodo] = useState<number>(30);
  const [datos, setDatos] = useState<Datos | null>(null);

  const cargar = useCallback(async () => setDatos(await productosSinRotacion(db, periodo)), [db, periodo]);
  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const total = (datos?.lista ?? []).reduce((s, p) => s + p.inmovilizado, 0);
  const mayor = datos?.lista[0]?.inmovilizado ?? 1;
  const encabezado = <EncabezadoApp titulo="Sin rotación" subtitulo="Plata quieta en el estante" onAtras={() => (router.canGoBack() ? router.back() : router.replace('/'))} />;

  return (
    <Pantalla encabezado={encabezado}>
      <Aparece>
        <Hoja relleno={espacios.xl} curva className="gap-m">
          <View className="flex-row items-center gap-l">
            <Image source={imagenes.ilustraciones.sinRotacion} style={{ width: 84, height: 84 }} resizeMode="contain" accessibilityIgnoresInvertColors />
            <View className="flex-1 gap-xs">
              <Text className="text-[13px] text-gris">Costo inmovilizado</Text>
              <ContadorMonto valor={total} formato={bs} className="font-extra text-[26px] text-tinta" />
              <Text className="text-[13px] text-gris">{datos ? `${datos.lista.length} productos sin ventas en ${periodo} días` : 'Calculando…'}</Text>
            </View>
          </View>
          <Chips<number> etiqueta="Período" valor={periodo} onCambiar={setPeriodo} opciones={PERIODOS.map((p) => ({ valor: p, texto: `${p} días` }))} />
          {datos?.recientes ? <Text className="text-[12.5px] text-gris">{datos.recientes} {datos.recientes === 1 ? 'producto recién cargado no cuenta' : 'productos recién cargados no cuentan'}: todavía no tuvieron tiempo de venderse.</Text> : null}
        </Hoja>
      </Aparece>
      {!datos ? (
        <Cargando filas={4} />
      ) : datos.lista.length === 0 ? (
        <Aparece indice={1}>
          <Aviso titulo="Todo se está vendiendo" mensaje={`Todos los productos con stock tuvieron ventas en los últimos ${periodo} días.`} imagen={imagenes.vacios.alertas} />
        </Aparece>
      ) : (
        <Aparece indice={1}>
          <Hoja relleno={espacios.l}>
            <TituloSeccion titulo="Productos quietos" subtitulo="Ordenados por la plata que tienen parada" />
            {datos.lista.map((p, i) => (
              <View key={p.id}>
                {i > 0 ? <Separador /> : null}
                <Pulsa onPress={() => router.push(`/detalle/${p.id}`)} accessibilityLabel={`${p.nombre}, ${bs(p.inmovilizado)} inmovilizados`} className="gap-s py-m">
                  <View className="flex-row items-center gap-m">
                    <Image source={imagenCategoria(p.categoria)} style={{ width: 42, height: 42 }} resizeMode="contain" accessibilityIgnoresInvertColors />
                    <View className="flex-1">
                      <Text className="font-extra text-[14.5px] text-tinta" numberOfLines={1}>
                        {p.nombre}
                      </Text>
                      <Text className="text-[12.5px] text-gris">
                        {numero(p.stock)} u. · {p.ultimaVenta ? `última venta ${hace(p.diasSinVenta)}` : `sin ventas desde el alta, ${hace(p.diasSinVenta)}`}
                      </Text>
                    </View>
                    <Text className="font-extra text-[15px] text-alerta dark:text-alerta-claro">{bs(p.inmovilizado)}</Text>
                  </View>
                  <BarraRanking fraccion={p.inmovilizado / mayor} color={pal.alerta} retraso={i * 60} />
                </Pulsa>
              </View>
            ))}
          </Hoja>
        </Aparece>
      )}
    </Pantalla>
  );
}
