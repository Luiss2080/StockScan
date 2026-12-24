import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Platform, View } from 'react-native';

import { useSesion } from '../src/auth';
import { FilaProducto } from '../src/components/producto/FilaProducto';
import { Text } from '../src/components/Texto';
import { FilaCarrito, type ItemCarrito } from '../src/components/venta/FilaCarrito';
import { Aparece, Aviso, BotonDegradado, BotonRedondo, Buscador, ContadorMonto, EncabezadoApp, Hoja, HojaApp, Pantalla, Separador, TituloSeccion, useDialogos } from '../src/components/ui';
import { buscarPorCodigo, listarProductos, obtenerProducto, type Producto } from '../src/db/productos';
import { cotizar, registrarVenta } from '../src/db/ventas';
import { bs } from '../src/lib/format';
import { redondear, totalAsignaciones } from '../src/lib/inventario';
import { imagenes } from '../src/ui/imagenes';
import { usePreferencias } from '../src/ui/preferencias';
import { espacios } from '../src/ui/tokens';

/** Venta de varios productos: se agregan con el escáner o buscando; cada parte sale del lote que vence antes (RP-02). */
export default function Vender() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { avisar, confirmar, toast } = useDialogos();
  const { continuo } = usePreferencias();
  const params = useLocalSearchParams<{ producto?: string; codigo?: string; t?: string }>();
  const [items, setItems] = useState<ItemCarrito[]>([]);
  const [buscar, setBuscar] = useState(false);
  const [texto, setTexto] = useState('');
  const [resultados, setResultados] = useState<Producto[]>([]);
  const [guardando, setGuardando] = useState(false);

  const poner = useCallback(
    async (p: Producto, cantidad: number) => {
      if (cantidad <= 0) return setItems((l) => l.filter((i) => i.producto.id !== p.id));
      const c = await cotizar(db, p.id, cantidad);
      if (c.disponible === 0) return void avisar({ titulo: `${p.nombre} no tiene stock para vender`, mensaje: 'Carga una entrada o revisa si sus lotes están vencidos.', tipo: 'aviso' });
      const n = Math.min(cantidad, c.disponible);
      const plan = n === cantidad ? c : await cotizar(db, p.id, n);
      const item: ItemCarrito = { producto: p, cantidad: n, asignaciones: plan.asignaciones, disponible: c.disponible, total: totalAsignaciones(plan.asignaciones) };
      setItems((l) => (l.some((i) => i.producto.id === p.id) ? l.map((i) => (i.producto.id === p.id ? item : i)) : [...l, item]));
    },
    [db, avisar],
  );

  const agregar = useCallback(
    async (p: Producto) => {
      const actual = items.find((i) => i.producto.id === p.id)?.cantidad ?? 0;
      await poner(p, actual + 1);
    },
    [items, poner],
  );

  // Llega desde la ficha (?producto=) o desde el escáner (?codigo=).
  useEffect(() => {
    if (params.producto) void obtenerProducto(db, Number(params.producto)).then((p) => p && agregar(p));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.producto]);
  useEffect(() => {
    if (!params.codigo) return;
    void buscarPorCodigo(db, params.codigo).then(async (p) => {
      if (!p) return avisar({ titulo: 'Código sin producto', mensaje: `El código ${params.codigo} no está en tu inventario.`, tipo: 'aviso' });
      await agregar(p);
      toast({ texto: `${p.nombre} agregado`, icono: 'cart' });
      // Lectura continua: vuelve a abrir el escáner para el siguiente producto (en el teléfono).
      if (continuo && Platform.OS !== 'web') router.push('/escaneo-codigo-barras?para=venta');
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.codigo, params.t]);

  useEffect(() => {
    if (!buscar) return;
    void listarProductos(db, { busqueda: texto, orden: 'nombre' }).then((l) => setResultados(l.filter((p) => p.stock > 0).slice(0, 30)));
  }, [db, buscar, texto]);

  const total = useMemo(() => redondear(items.reduce((s, i) => s + i.total, 0)), [items]);
  const unidades = items.reduce((s, i) => s + i.cantidad, 0);

  async function cobrar() {
    if (!items.length) return;
    const ok = await confirmar({ titulo: `Cobrar ${bs(total)}`, mensaje: `${unidades} ${unidades === 1 ? 'unidad' : 'unidades'} de ${items.length} ${items.length === 1 ? 'producto' : 'productos'}.`, icono: 'cash-outline', textoAceptar: 'Registrar venta' });
    if (!ok) return;
    setGuardando(true);
    try {
      const v = await registrarVenta(db, items.map((i) => ({ producto_id: i.producto.id, cantidad: i.cantidad })), usuario?.usuario ?? 'local');
      setItems([]);
      toast({ texto: `Venta registrada: ${bs(v.total)}`, icono: 'checkmark-circle' });
    } catch (e) {
      void avisar({ titulo: 'No se pudo guardar. Intenta de nuevo.', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  const encabezado = (
    <EncabezadoApp
      titulo="Nueva venta"
      subtitulo="Sale primero lo que vence antes"
      onAtras={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      acciones={<BotonRedondo icono="receipt-outline" etiqueta="Ventas y cierre de hoy" onPress={() => router.push('/cierre-diario')} />}
    />
  );
  const pie = items.length ? (
    <View className="flex-row items-center gap-m">
      <View className="flex-1">
        <Text className="text-[12.5px] text-gris">Total · {unidades} u.</Text>
        <ContadorMonto valor={total} formato={bs} className="font-extra text-[22px] text-tinta" />
      </View>
      <BotonDegradado texto="Cobrar" icono="cash-outline" onPress={() => void cobrar()} cargando={guardando} className="flex-1" />
    </View>
  ) : undefined;

  return (
    <Pantalla encabezado={encabezado} pie={pie}>
      <Aparece>
        <Hoja relleno={espacios.l} className="gap-m">
          <View className="flex-row gap-s">
            <BotonDegradado texto="Escanear" icono="barcode-outline" onPress={() => router.push('/escaneo-codigo-barras?para=venta')} className="flex-1" />
            <BotonDegradado texto="Buscar" icono="search" variante="contorno" onPress={() => setBuscar(true)} className="flex-1" />
          </View>
        </Hoja>
      </Aparece>
      <Aparece indice={1}>
        {items.length === 0 ? (
          <Aviso titulo="La venta está vacía" mensaje="Escanea los productos o búscalos por nombre. Puedes agregar varios antes de cobrar." imagen={imagenes.vacios.ventas} />
        ) : (
          <Hoja relleno={espacios.l}>
            <TituloSeccion titulo="Productos" subtitulo="El precio de oferta se aplica a su lote" />
            {items.map((i, n) => (
              <View key={i.producto.id}>
                {n > 0 ? <Separador /> : null}
                <FilaCarrito item={i} onCambiar={(c) => void poner(i.producto, c)} />
              </View>
            ))}
          </Hoja>
        )}
      </Aparece>

      <HojaApp visible={buscar} titulo="Agregar producto" subtitulo="Solo los que tienen stock" onCerrar={() => setBuscar(false)}>
        <View className="gap-s pt-m">
          <Buscador valor={texto} onCambiar={setTexto} placeholder="Nombre o código" />
          {resultados.length === 0 ? <Text className="py-m text-center text-[13.5px] text-gris">Sin resultados.</Text> : null}
          {resultados.map((p, i) => (
            <View key={p.id}>
              {i > 0 ? <Separador /> : null}
              <FilaProducto producto={p} onPress={() => (void agregar(p), toast({ texto: `${p.nombre} agregado`, icono: 'cart' }))} />
            </View>
          ))}
        </View>
      </HojaApp>
    </Pantalla>
  );
}
