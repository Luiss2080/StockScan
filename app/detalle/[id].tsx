import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';
import { Image, View } from 'react-native';

import { useSesion } from '../../src/auth';
import { FilaLote } from '../../src/components/lotes/FilaLote';
import { HojaBaja, HojaEntrada } from '../../src/components/lotes/Hojas';
import { FilaMovimiento } from '../../src/components/producto/FilaMovimiento';
import { useAccionesProducto } from '../../src/components/producto/useAccionesProducto';
import { Text } from '../../src/components/Texto';
import { Aparece, Aviso, BotonDegradado, BotonRedondo, Cargando, EncabezadoApp, FilaDato, Hoja, Insignia, Pantalla, Separador, TituloSeccion, useDialogos } from '../../src/components/ui';
import { borrarLote, lotesDeProducto, type Lote } from '../../src/db/lotes';
import { obtenerProducto, type Producto } from '../../src/db/productos';
import { leerDiasAlerta } from '../../src/db/reglas';
import { listarMovimientos, type Movimiento } from '../../src/db/reportes';
import { bs, hoyISO, numero } from '../../src/lib/format';
import { debeAlertar, ordenarFefo } from '../../src/lib/inventario';
import { nombreCategoria } from '../../src/lib/producto';
import { useDiseno } from '../../src/ui/diseno';
import { imagenCategoria, imagenes } from '../../src/ui/imagenes';
import { espacios } from '../../src/ui/tokens';

type Datos = { producto: Producto; lotes: Lote[]; movimientos: Movimiento[]; diasAlerta: number };

/** Ficha del producto: stock calculado desde los lotes, lotes en orden de salida (HU-02), movimientos y acciones. */
export default function Detalle() {
  const db = useSQLiteContext();
  const { puede } = useSesion();
  const { opciones, avisar, confirmar, toast } = useDialogos();
  const { esTablet } = useDiseno();
  const params = useLocalSearchParams<{ id: string; accion?: string }>();
  const id = Number(params.id);
  const [datos, setDatos] = useState<Datos | null | undefined>(undefined);
  const [entrada, setEntrada] = useState(false);
  const [baja, setBaja] = useState<Lote | null>(null);

  const cargar = useCallback(async () => {
    const producto = await obtenerProducto(db, id);
    if (!producto) return setDatos(null);
    const [lotes, movimientos, diasAlerta] = await Promise.all([lotesDeProducto(db, id), listarMovimientos(db, { productoId: id, limite: 8 }), leerDiasAlerta(db)]);
    setDatos({ producto, lotes, movimientos, diasAlerta });
  }, [db, id]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );
  useEffect(() => {
    if (params.accion === 'entrada' && puede('cargar_entrada')) setEntrada(true);
  }, [params.accion, puede]);

  const acciones = useAccionesProducto(cargar, () => router.back());
  const volver = () => (router.canGoBack() ? router.back() : router.replace('/productos'));

  if (datos === undefined) return <Pantalla encabezado={<EncabezadoApp titulo="Producto" onAtras={volver} />}><Cargando filas={3} /></Pantalla>;
  if (datos === null)
    return (
      <Pantalla encabezado={<EncabezadoApp titulo="Producto" onAtras={volver} />}>
        <Aviso titulo="El producto ya no existe" mensaje="Puede que lo hayan borrado." imagen={imagenes.vacios.busqueda} accion="Ir a productos" onAccion={() => router.replace('/productos')} />
      </Pantalla>
    );

  const { producto: p, lotes, movimientos, diasAlerta } = datos;
  const hoy = hoyISO();
  const conStock = ordenarFefo(lotes.filter((l) => l.cantidad > 0 && !(l.vence && l.vence < hoy)));
  const primero = conStock[0]?.id;
  const margen = p.precio - p.costo;

  function opcionesLote(l: Lote) {
    const alerta = debeAlertar(l, hoy, diasAlerta) && !(l.vence && l.vence < hoy);
    opciones(l.vence ? `Lote que vence el ${l.vence.split('-').reverse().join('/')}` : 'Lote sin vencimiento', [
      ...(alerta || l.precio_oferta != null ? [{ icono: 'pricetag' as const, texto: l.precio_oferta != null ? 'Ver o cambiar la oferta' : 'Sugerir oferta', detalle: 'Descuento según los días que quedan', onPress: () => router.push(`/sugerencia-oferta?lote=${l.id}`) }] : []),
      ...(l.cantidad > 0 && puede('registrar_baja') ? [{ icono: 'trash' as const, texto: 'Dar de baja', detalle: 'Vencido, dañado o faltante', onPress: () => setBaja(l) }] : []),
      ...(puede('editar_producto') && l.cantidad === l.cantidad_inicial
        ? [
            {
              icono: 'close-circle' as const,
              texto: 'Borrar lote cargado por error',
              peligro: true,
              onPress: async () => {
                const ok = await confirmar({ titulo: '¿Borrar el lote?', mensaje: 'Se borra la entrada. Esta acción no se puede deshacer.', icono: 'trash-outline', textoAceptar: 'Borrar', peligro: true });
                if (!ok) return;
                try {
                  await borrarLote(db, l.id);
                  toast({ texto: 'Lote borrado', icono: 'trash' });
                  await cargar();
                } catch (e) {
                  void avisar({ titulo: e instanceof Error ? e.message : 'No se pudo borrar', tipo: 'error' });
                }
              },
            },
          ]
        : []),
    ]);
  }

  const encabezado = <EncabezadoApp titulo={p.nombre} subtitulo={p.codigo ?? 'Sin código'} onAtras={volver} acciones={<BotonRedondo icono="ellipsis-horizontal" etiqueta="Más opciones" onPress={() => acciones(p)} />} />;
  return (
    <Pantalla encabezado={encabezado}>
      <Aparece>
        <Hoja relleno={espacios.xl} curva className="gap-l">
          <View className="flex-row items-center gap-l">
            <View className="h-[84px] w-[84px] items-center justify-center rounded-tarjeta bg-marca-suave">
              <Image source={imagenCategoria(p.categoria)} style={{ width: 70, height: 70 }} resizeMode="contain" accessibilityIgnoresInvertColors />
            </View>
            <View className="flex-1 gap-xs">
              <Text className="text-[12.5px] font-negrita uppercase tracking-[0.5px] text-acento">{nombreCategoria(p.categoria)}</Text>
              <Text className="font-extra text-[34px] leading-[38px] text-tinta">{numero(p.stock)}</Text>
              <Text className="text-[13px] text-gris">en stock · {p.lotes} {p.lotes === 1 ? 'lote' : 'lotes'} con existencias</Text>
            </View>
          </View>
          <View className="flex-row flex-wrap gap-s">
            {p.stock === 0 ? <Insignia texto="Sin stock" tono="peligro" icono="close-circle" /> : p.minimo > 0 && p.stock <= p.minimo ? <Insignia texto={`Por agotarse (mínimo ${p.minimo})`} tono="aviso" icono="trending-down" /> : <Insignia texto="Stock al día" tono="exito" icono="checkmark-circle" />}
            {p.favorito ? <Insignia texto="Favorito" tono="aviso" icono="star" /> : null}
          </View>
          <View className="flex-row gap-s">
            {puede('vender') ? <BotonDegradado texto="Vender" icono="cart-outline" onPress={() => router.push(`/vender?producto=${p.id}`)} className="flex-1" deshabilitado={p.stock === 0} /> : null}
            {puede('cargar_entrada') ? <BotonDegradado texto="Entrada" icono="add-circle-outline" variante="contorno" onPress={() => setEntrada(true)} className="flex-1" /> : null}
          </View>
        </Hoja>
      </Aparece>

      <View className={esTablet ? 'flex-row items-start gap-l' : 'gap-l'}>
        <Aparece indice={1} className={esTablet ? 'flex-1' : undefined}>
          <Hoja relleno={espacios.l}>
            <TituloSeccion titulo="Precio y valor" />
            <FilaDato etiqueta="Precio de venta" valor={bs(p.precio)} destacado />
            <FilaDato etiqueta="Costo de la última compra" valor={bs(p.costo)} />
            <FilaDato etiqueta="Ganancia por unidad" valor={bs(margen)} color={margen < 0 ? '#DC2626' : undefined} />
            <FilaDato etiqueta="Valor del stock al costo" valor={bs(lotes.reduce((s, l) => s + l.cantidad * l.costo, 0))} />
            <FilaDato etiqueta="Stock mínimo" valor={numero(p.minimo)} separador={false} />
          </Hoja>
        </Aparece>
        <Aparece indice={2} className={esTablet ? 'flex-1' : undefined}>
          <Hoja relleno={espacios.l}>
            <TituloSeccion titulo="Lotes" subtitulo="Las ventas salen primero del que vence antes" accion="Todos" onAccion={() => router.push('/lotes-fecha-vencimiento')} />
            {lotes.length === 0 ? (
              <Aviso titulo="Todavía no hay lotes" mensaje="Carga una entrada con su cantidad y fecha de vencimiento." imagen={imagenes.vacios.lotes} accion={puede('cargar_entrada') ? 'Cargar entrada' : undefined} iconoAccion="add-circle" onAccion={() => setEntrada(true)} />
            ) : (
              lotes.slice(0, 8).map((l, i) => (
                <View key={l.id}>
                  {i > 0 ? <Separador /> : null}
                  <FilaLote lote={l} diasAlerta={diasAlerta} primero={l.id === primero && conStock.length > 1} onPress={() => opcionesLote(l)} />
                </View>
              ))
            )}
          </Hoja>
        </Aparece>
      </View>

      <Aparece indice={3}>
        <Hoja relleno={espacios.l}>
          <TituloSeccion titulo="Movimientos" subtitulo="Entradas, ventas y bajas de este producto" accion="Historial" onAccion={() => router.push(`/historial?producto=${p.id}`)} />
          {movimientos.length === 0 ? (
            <Text className="py-m text-[13.5px] text-gris">Todavía no hay registros.</Text>
          ) : (
            movimientos.map((m, i) => (
              <View key={m.id}>
                {i > 0 ? <Separador /> : null}
                <FilaMovimiento movimiento={m} sinNombre />
              </View>
            ))
          )}
        </Hoja>
      </Aparece>

      <HojaEntrada visible={entrada} productoId={p.id} nombre={p.nombre} costo={p.costo} onCerrar={() => setEntrada(false)} onListo={() => (setEntrada(false), void cargar())} />
      <HojaBaja lote={baja ? { ...baja, nombre: p.nombre } : null} onCerrar={() => setBaja(null)} onListo={() => (setBaja(null), void cargar())} />
    </Pantalla>
  );
}
