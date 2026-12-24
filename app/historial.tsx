import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo, useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { FilaMovimiento } from '../src/components/producto/FilaMovimiento';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, BotonRedondo, Buscador, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, Separador, useAlCambiar, VerMas } from '../src/components/ui';
import { obtenerProducto } from '../src/db/productos';
import { listarMovimientos, type Movimiento, type TipoMovimiento } from '../src/db/reportes';
import { tituloDia } from '../src/lib/fechas';
import { hoyISO } from '../src/lib/format';
import { imagenes } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';
import { espacios } from '../src/ui/tokens';

const TANDA = 60;
const diaLocal = (iso: string) => hoyISO(new Date(iso));

/** Historial de movimientos (RB-05: el stock sale de aquí): filtros por tipo, buscador y agrupado por día. */
export default function Historial() {
  const db = useSQLiteContext();
  const pal = usePaleta();
  const params = useLocalSearchParams<{ producto?: string }>();
  const productoId = params.producto ? Number(params.producto) : undefined;
  const [tipo, setTipo] = useState<TipoMovimiento | ''>('');
  const [busqueda, setBusqueda] = useState('');
  const [lista, setLista] = useState<Movimiento[] | null>(null);
  const [nombre, setNombre] = useState<string | null>(null);
  const [mostrar, setMostrar] = useState(TANDA);
  const [refrescando, setRefrescando] = useState(false);

  const cargar = useCallback(async () => {
    setLista(await listarMovimientos(db, { tipo: tipo || null, busqueda, productoId, limite: 1000 }));
    if (productoId) setNombre((await obtenerProducto(db, productoId))?.nombre ?? null);
  }, [db, tipo, busqueda, productoId]);
  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );
  useAlCambiar(`${tipo}|${busqueda}`, () => setMostrar(TANDA));

  const grupos = useMemo(() => {
    const salida: { dia: string; filas: Movimiento[] }[] = [];
    for (const m of (lista ?? []).slice(0, mostrar)) {
      const dia = diaLocal(m.fecha);
      const ultimo = salida[salida.length - 1];
      if (ultimo?.dia === dia) ultimo.filas.push(m);
      else salida.push({ dia, filas: [m] });
    }
    return salida;
  }, [lista, mostrar]);

  const hoy = hoyISO();
  const encabezado = (
    <EncabezadoApp
      titulo="Historial"
      subtitulo={nombre ?? 'Entradas, ventas y bajas'}
      onAtras={router.canGoBack() ? () => router.back() : undefined}
      acciones={<BotonRedondo icono="cash-outline" etiqueta="Cierre de caja" onPress={() => router.push('/cierre-diario')} />}
    />
  );

  return (
    <Pantalla
      encabezado={encabezado}
      refreshControl={<RefreshControl refreshing={refrescando} onRefresh={async () => (setRefrescando(true), await cargar(), setRefrescando(false))} tintColor={pal.acento} />}
    >
      <Aparece>
        <Hoja relleno={12} className="gap-m">
          {productoId ? null : <Buscador valor={busqueda} onCambiar={setBusqueda} placeholder="Buscar producto o código" />}
          <Chips<TipoMovimiento | ''>
            etiqueta="Tipo de movimiento"
            valor={tipo}
            onCambiar={setTipo}
            opciones={[
              { valor: '', texto: 'Todos' },
              { valor: 'venta', texto: 'Ventas', icono: 'cart-outline' },
              { valor: 'entrada', texto: 'Entradas', icono: 'arrow-down-circle-outline' },
              { valor: 'baja', texto: 'Bajas', icono: 'trash-outline' },
            ]}
          />
        </Hoja>
      </Aparece>
      {!lista ? (
        <Cargando filas={5} />
      ) : lista.length === 0 ? (
        <Aviso titulo="Todavía no hay registros" mensaje="Las ventas, entradas y bajas aparecen aquí apenas se registran." imagen={imagenes.vacios.ventas} />
      ) : (
        <>
          {grupos.map((g, n) => (
            <Aparece key={g.dia} indice={Math.min(n + 1, 6)}>
              <Hoja relleno={espacios.l}>
                <Text className="pb-xs font-extra text-[13px] uppercase tracking-[0.5px] text-acento">{tituloDia(g.dia, hoy)}</Text>
                {g.filas.map((m, i) => (
                  <View key={m.id}>
                    {i > 0 ? <Separador /> : null}
                    <FilaMovimiento movimiento={m} onPress={() => router.push(`/detalle/${m.producto_id}`)} />
                  </View>
                ))}
              </Hoja>
            </Aparece>
          ))}
          <VerMas restan={lista.length - Math.min(mostrar, lista.length)} tanda={TANDA} nombre={['movimiento', 'movimientos']} onPress={() => setMostrar((m) => m + TANDA)} />
        </>
      )}
    </Pantalla>
  );
}
