import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { View } from 'react-native';

import { useSesion } from '../src/auth';
import { FilaLote } from '../src/components/lotes/FilaLote';
import { HojaBaja } from '../src/components/lotes/Hojas';
import { Aparece, Aviso, BotonRedondo, Buscador, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, Separador, useAlCambiar, VerMas, useDialogos } from '../src/components/ui';
import { listarLotes, type EstadoLote, type LoteConProducto } from '../src/db/lotes';
import { leerDiasAlerta } from '../src/db/reglas';
import { hoyISO } from '../src/lib/format';
import { imagenes } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

const TANDA = 40;

/** Todos los lotes (HU-02): cada ingreso por separado, con su vencimiento, lo que queda y sus acciones. */
export default function Lotes() {
  const db = useSQLiteContext();
  const { puede } = useSesion();
  const { opciones } = useDialogos();
  const [estado, setEstado] = useState<EstadoLote>('vigentes');
  const [busqueda, setBusqueda] = useState('');
  const [lista, setLista] = useState<LoteConProducto[] | null>(null);
  const [diasAlerta, setDiasAlerta] = useState(30);
  const [mostrar, setMostrar] = useState(TANDA);
  const [baja, setBaja] = useState<LoteConProducto | null>(null);
  const [error, setError] = useState(false);

  const cargar = useCallback(async () => {
    setError(false);
    try {
      const [l, d] = await Promise.all([listarLotes(db, estado, busqueda), leerDiasAlerta(db)]);
      setLista(l);
      setDiasAlerta(d);
    } catch (e) {
      console.error(e);
      setError(true);
    }
  }, [db, estado, busqueda]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );
  useAlCambiar(`${estado}|${busqueda}`, () => setMostrar(TANDA));

  function acciones(l: LoteConProducto) {
    const vencido = !!l.vence && l.vence < hoyISO();
    opciones(l.nombre, [
      { icono: 'cube', texto: 'Ver ficha del producto', onPress: () => router.push(`/detalle/${l.producto_id}`) },
      ...(l.cantidad > 0 && !vencido && l.vence ? [{ icono: 'pricetag' as const, texto: l.precio_oferta != null ? 'Ver la oferta' : 'Sugerir oferta', onPress: () => router.push(`/sugerencia-oferta?lote=${l.id}`) }] : []),
      ...(l.cantidad > 0 && puede('registrar_baja') ? [{ icono: 'trash' as const, texto: 'Dar de baja', detalle: vencido ? 'Lote vencido' : 'Dañado o faltante', onPress: () => setBaja(l) }] : []),
    ]);
  }

  const visibles = (lista ?? []).slice(0, mostrar);
  const encabezado = <EncabezadoApp titulo="Lotes" subtitulo="Cada ingreso con su vencimiento" onAtras={() => (router.canGoBack() ? router.back() : router.replace('/'))} acciones={<BotonRedondo icono="alarm-outline" etiqueta="Alertas" onPress={() => router.push('/alertas-dias-restantes')} />} />;

  return (
    <Pantalla encabezado={encabezado}>
      <Aparece>
        <Hoja relleno={12} className="gap-m">
          <Buscador valor={busqueda} onCambiar={setBusqueda} placeholder="Buscar producto o código" />
          <Chips<EstadoLote>
            etiqueta="Estado del lote"
            deslizable
            valor={estado}
            onCambiar={setEstado}
            opciones={[
              { valor: 'vigentes', texto: 'Con stock', icono: 'cube-outline' },
              { valor: 'alerta', texto: 'Por vencer', icono: 'alarm-outline' },
              { valor: 'vencidos', texto: 'Vencidos', icono: 'trash-outline' },
              { valor: 'agotados', texto: 'Agotados', icono: 'archive-outline' },
              { valor: 'todos', texto: 'Todos' },
            ]}
          />
        </Hoja>
      </Aparece>
      {error ? (
        <Aviso titulo="No se pudo cargar" mensaje="Intenta de nuevo." accion="Reintentar" iconoAccion="refresh" onAccion={() => void cargar()} />
      ) : !lista ? (
        <Cargando filas={5} />
      ) : lista.length === 0 ? (
        <Aparece indice={1}>
          <Aviso titulo="No hay lotes aquí" mensaje="Las entradas de mercadería se cargan desde la ficha de cada producto, con su cantidad y vencimiento." imagen={imagenes.vacios.lotes} accion="Ir a productos" iconoAccion="cube-outline" onAccion={() => router.push('/productos')} />
        </Aparece>
      ) : (
        <Aparece indice={1}>
          <Hoja relleno={espacios.l}>
            {visibles.map((l, i) => (
              <View key={l.id}>
                {i > 0 ? <Separador /> : null}
                <FilaLote lote={l} conNombre diasAlerta={diasAlerta} onPress={() => acciones(l)} />
              </View>
            ))}
            <VerMas restan={lista.length - visibles.length} tanda={TANDA} nombre={['lote', 'lotes']} onPress={() => setMostrar((m) => m + TANDA)} />
          </Hoja>
        </Aparece>
      )}
      <HojaBaja lote={baja} onCerrar={() => setBaja(null)} onListo={() => (setBaja(null), void cargar())} />
    </Pantalla>
  );
}
