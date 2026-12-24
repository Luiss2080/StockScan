import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { View } from 'react-native';

import { useSesion } from '../src/auth';
import { FilaProducto } from '../src/components/producto/FilaProducto';
import { useAccionesProducto } from '../src/components/producto/useAccionesProducto';
import { Aparece, Aviso, BotonRedondo, Buscador, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, Separador, useAlCambiar, VerMas, useDialogos } from '../src/components/ui';
import { contarPorCategoria, listarProductos, type Filtro, type Orden, type Producto } from '../src/db/productos';
import { leerDiasAlerta } from '../src/db/reglas';
import { CATEGORIAS, NOMBRE_CATEGORIA } from '../src/lib/producto';
import { anchoCelda, useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';

const TANDA = 40;
const ORDENES: { valor: Orden; texto: string; icono: 'text' | 'trending-up' | 'alarm' | 'cash' }[] = [
  { valor: 'nombre', texto: 'Por nombre', icono: 'text' },
  { valor: 'stock', texto: 'Menos stock primero', icono: 'trending-up' },
  { valor: 'vence', texto: 'Vence antes primero', icono: 'alarm' },
  { valor: 'valor', texto: 'Más plata en stock', icono: 'cash' },
];

/** Lista principal de productos: buscador, filtros por estado y categoría, orden y acciones por fila. */
export default function Productos() {
  const db = useSQLiteContext();
  const { puede } = useSesion();
  const { opciones } = useDialogos();
  const { columnas, anchoUtil } = useDiseno();
  const params = useLocalSearchParams<{ filtro?: Filtro }>();
  const [busqueda, setBusqueda] = useState('');
  const [filtro, setFiltro] = useState<Filtro>(params.filtro ?? 'todos');
  const [categoria, setCategoria] = useState<string>('');
  const [orden, setOrden] = useState<Orden>('nombre');
  const [lista, setLista] = useState<Producto[] | null>(null);
  const [cuentas, setCuentas] = useState<Record<string, number>>({});
  const [diasAlerta, setDiasAlerta] = useState(30);
  const [mostrar, setMostrar] = useState(TANDA);
  const [error, setError] = useState(false);

  const cargar = useCallback(async () => {
    setError(false);
    try {
      const [l, c, d] = await Promise.all([listarProductos(db, { busqueda, filtro, categoria: categoria || null, orden }), contarPorCategoria(db), leerDiasAlerta(db)]);
      setLista(l);
      setCuentas(c);
      setDiasAlerta(d);
    } catch (e) {
      console.error(e);
      setError(true);
    }
  }, [db, busqueda, filtro, categoria, orden]);

  const acciones = useAccionesProducto(cargar);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );
  useAlCambiar(`${busqueda}|${filtro}|${categoria}|${orden}`, () => setMostrar(TANDA));

  const elegirOrden = () =>
    opciones(
      'Ordenar productos',
      ORDENES.map((o) => ({ icono: o.icono, texto: o.texto, elegida: o.valor === orden, onPress: () => setOrden(o.valor) })),
    );

  const encabezado = (
    <EncabezadoApp
      titulo="Productos"
      subtitulo={lista ? `${lista.length} ${lista.length === 1 ? 'producto' : 'productos'}` : 'Tu inventario'}
      acciones={
        <>
          <BotonRedondo icono="swap-vertical" etiqueta="Ordenar" onPress={elegirOrden} />
          {puede('alta_producto') ? <BotonRedondo icono="add" etiqueta="Nuevo producto" onPress={() => router.push('/nuevo')} /> : null}
        </>
      }
    />
  );
  const visibles = (lista ?? []).slice(0, mostrar);
  const celda = columnas > 1 ? anchoCelda(anchoUtil, columnas) : undefined;

  return (
    <Pantalla encabezado={encabezado} barra="productos">
      <Aparece>
        <Hoja relleno={12} className="gap-m">
          <Buscador valor={busqueda} onCambiar={setBusqueda} placeholder="Buscar por nombre o código" />
          <Chips<Filtro>
            etiqueta="Filtrar productos"
            deslizable
            valor={filtro}
            onCambiar={setFiltro}
            opciones={[
              { valor: 'todos', texto: 'Todos' },
              { valor: 'alerta', texto: 'Por vencer', icono: 'alarm-outline' },
              { valor: 'agotarse', texto: 'Por agotarse', icono: 'trending-down-outline' },
              { valor: 'sin_stock', texto: 'Sin stock', icono: 'close-circle-outline' },
              { valor: 'favoritos', texto: 'Favoritos', icono: 'star-outline' },
            ]}
          />
          <Chips<string>
            etiqueta="Categoría"
            deslizable
            valor={categoria}
            onCambiar={(c) => setCategoria(c === categoria ? '' : c)}
            opciones={[{ valor: '', texto: 'Todas las categorías' }, ...CATEGORIAS.filter((c) => cuentas[c]).map((c) => ({ valor: c, texto: NOMBRE_CATEGORIA[c], contador: cuentas[c] }))]}
          />
        </Hoja>
      </Aparece>

      {error ? (
        <Aviso titulo="No se pudo cargar" mensaje="Intenta de nuevo." icono="alert-circle-outline" accion="Reintentar" iconoAccion="refresh" onAccion={() => void cargar()} />
      ) : !lista ? (
        <Cargando filas={5} />
      ) : lista.length === 0 ? (
        <Aparece indice={1}>
          {busqueda || filtro !== 'todos' || categoria ? (
            <Aviso titulo="Sin resultados" mensaje="Ningún producto coincide con la búsqueda o el filtro." imagen={imagenes.vacios.busqueda} accion="Quitar filtros" iconoAccion="close" onAccion={() => (setBusqueda(''), setFiltro('todos'), setCategoria(''))} />
          ) : (
            <Aviso titulo="Todavía no hay productos" mensaje="Escanea un código de barras o carga el producto a mano." imagen={imagenes.vacios.productos} accion="Escanear producto" iconoAccion="barcode-outline" onAccion={() => router.push('/escaneo-codigo-barras')} />
          )}
        </Aparece>
      ) : (
        <Aparece indice={1}>
          <Hoja relleno={celda ? 12 : 16}>
            <View className={celda ? 'flex-row flex-wrap gap-x-l' : undefined}>
              {visibles.map((p, i) => (
                <View key={p.id} style={celda ? { width: celda - 24 } : undefined}>
                  {i > 0 && !celda ? <Separador /> : null}
                  <FilaProducto producto={p} diasAlerta={diasAlerta} onPress={() => router.push(`/detalle/${p.id}`)} onLongPress={() => acciones(p)} />
                </View>
              ))}
            </View>
            <VerMas restan={lista.length - visibles.length} tanda={TANDA} nombre={['producto', 'productos']} onPress={() => setMostrar((m) => m + TANDA)} />
          </Hoja>
        </Aparece>
      )}
    </Pantalla>
  );
}
