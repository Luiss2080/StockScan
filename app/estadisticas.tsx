import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { View } from 'react-native';

import { Text } from '../src/components/Texto';
import { Aparece, Aviso, BarraRanking, BarrasDobles, Cargando, Chips, Dona, EncabezadoApp, FilaDato, Hoja, Leyenda, Pantalla, Pulsa, Separador, TituloSeccion } from '../src/components/ui';
import { estadisticas } from '../src/db/reportes';
import { inicialDia } from '../src/lib/fechas';
import { bs, hoyISO, numero } from '../src/lib/format';
import { nombreCategoria } from '../src/lib/producto';
import { useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';
import { espacios } from '../src/ui/tokens';

type Datos = Awaited<ReturnType<typeof estadisticas>>;
const COLORES = ['#14B8A6', '#0F766E', '#F59E0B', '#5EEAD4', '#134E4A', '#FB923C', '#64748B', '#A3E635'];

/** Estadísticas de ventas: días, categorías, más vendidos y ganancia (sobre los movimientos registrados). */
export default function Estadisticas() {
  const db = useSQLiteContext();
  const pal = usePaleta();
  const { esTablet } = useDiseno();
  const [dias, setDias] = useState(7);
  const [datos, setDatos] = useState<Datos | null>(null);

  const cargar = useCallback(async () => setDatos(await estadisticas(db, dias)), [db, dias]);
  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const hoy = hoyISO();
  const mayor = datos?.top[0]?.unidades ?? 1;
  const encabezado = <EncabezadoApp titulo="Estadísticas" subtitulo="Cómo se está vendiendo" onAtras={() => (router.canGoBack() ? router.back() : router.replace('/'))} />;

  return (
    <Pantalla encabezado={encabezado}>
      <Aparece>
        <Hoja relleno={espacios.xl} curva className="gap-m">
          <Chips<number> etiqueta="Período" valor={dias} onCambiar={(d) => (setDatos(null), setDias(d))} opciones={[7, 14, 30].map((d) => ({ valor: d, texto: `${d} días` }))} />
          {datos ? (
            <View className="flex-row gap-m">
              <View className="flex-1 rounded-boton bg-marca-suave p-m">
                <Text className="text-[12.5px] text-gris">Vendido</Text>
                <Text className="font-extra text-[20px] text-tinta">{bs(datos.venta)}</Text>
              </View>
              <View className="flex-1 rounded-boton bg-exito-suave p-m">
                <Text className="text-[12.5px] text-gris">Ganancia</Text>
                <Text className="font-extra text-[20px] text-exito dark:text-exito-claro">{bs(datos.ganancia)}</Text>
              </View>
            </View>
          ) : null}
        </Hoja>
      </Aparece>
      {!datos ? (
        <Cargando filas={3} />
      ) : datos.venta === 0 ? (
        <Aviso titulo="Todavía no hay ventas" mensaje="Cuando registres ventas, aquí verás los días fuertes, las categorías y los productos que más salen." imagen={imagenes.vacios.ventas} accion="Nueva venta" iconoAccion="cart-outline" onAccion={() => router.push('/vender')} />
      ) : (
        <>
          <Aparece indice={1}>
            <Hoja relleno={espacios.l} className="gap-s">
              <TituloSeccion titulo="Ventas por día" subtitulo={`Últimos ${dias} días`} />
              <BarrasDobles
                datos={datos.serie.map((d) => ({ etiqueta: dias <= 14 ? inicialDia(d.dia) : d.dia.slice(8), a: 0, b: d.total, resaltada: d.dia === hoy }))}
                colorA="transparent"
                colorB={pal.acento}
                describir={(d) => `${d.etiqueta}: ${bs(d.b)}`}
              />
            </Hoja>
          </Aparece>
          <View className={esTablet ? 'flex-row items-start gap-l' : 'gap-l'}>
            <Aparece indice={2} className={esTablet ? 'flex-1' : undefined}>
              <Hoja relleno={espacios.l} className="items-center gap-m">
                <TituloSeccion titulo="Por categoría" />
                <Dona porciones={datos.categorias.map((c, i) => ({ clave: c.categoria ?? 'otros', texto: nombreCategoria(c.categoria), valor: c.total, color: COLORES[i % COLORES.length] }))} centro={bs(datos.venta)} subtitulo="vendido" />
                <View className="flex-row flex-wrap justify-center gap-m">
                  {datos.categorias.map((c, i) => (
                    <Leyenda key={c.categoria ?? 'otros'} color={COLORES[i % COLORES.length]} texto={`${nombreCategoria(c.categoria)} ${bs(c.total)}`} />
                  ))}
                </View>
              </Hoja>
            </Aparece>
            <Aparece indice={3} className={esTablet ? 'flex-1' : undefined}>
              <Hoja relleno={espacios.l}>
                <TituloSeccion titulo="Los más vendidos" />
                {datos.top.map((p, i) => (
                  <View key={p.id}>
                    {i > 0 ? <Separador /> : null}
                    <Pulsa onPress={() => router.push(`/detalle/${p.id}`)} accessibilityLabel={`${p.nombre}, ${p.unidades} unidades`} className="gap-s py-m">
                      <View className="flex-row items-center gap-m">
                        <Text className="w-[22px] font-extra text-[15px] text-acento">{i + 1}</Text>
                        <Text className="flex-1 font-extra text-[14.5px] text-tinta" numberOfLines={1}>
                          {p.nombre}
                        </Text>
                        <Text className="text-[13px] text-gris">
                          {numero(p.unidades)} u. · {bs(p.total)}
                        </Text>
                      </View>
                      <BarraRanking fraccion={p.unidades / mayor} color={pal.acento} retraso={i * 60} />
                    </Pulsa>
                  </View>
                ))}
                <FilaDato etiqueta="Margen promedio" valor={`${Math.round((datos.ganancia / datos.venta) * 100)} %`} separador={false} />
              </Hoja>
            </Aparece>
          </View>
        </>
      )}
    </Pantalla>
  );
}
