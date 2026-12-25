import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { useSesion } from '../src/auth';
import { CamposLote, LOTE_VACIO } from '../src/components/lotes/CamposLote';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, useAlCambiar, BotonDegradado, Campo, Cargando, Chips, EncabezadoApp, Hoja, Interruptor, Pantalla, Pulsa, TituloSeccion, useDialogos } from '../src/components/ui';
import { registrarEntrada } from '../src/db/lotes';
import { actualizarProducto, crearProducto, MENSAJE_CODIGO_REPETIDO, obtenerProducto, siguienteCodigoInterno } from '../src/db/productos';
import { bs, hoyISO } from '../src/lib/format';
import { aNumero, CATEGORIAS, NOMBRE_CATEGORIA, validarLote, validarProducto, type ErroresLote, type ErroresProducto, type FormLote, type FormProducto } from '../src/lib/producto';
import { usePaleta } from '../src/ui/paleta';
import { espacios } from '../src/ui/tokens';

const VACIO: FormProducto = { codigo: '', nombre: '', categoria: '', costo: '', precio: '', minimo: '' };
const texto = (n: number) => String(n).replace('.', ',');

/** Alta y edición de producto (RB-01): código escaneado o escrito, categoría, precios y la primera entrada con vencimiento. */
export default function Nuevo() {
  const db = useSQLiteContext();
  const pal = usePaleta();
  const { usuario, puede } = useSesion();
  const { avisar, toast } = useDialogos();
  const params = useLocalSearchParams<{ id?: string; codigo?: string }>();
  const id = params.id ? Number(params.id) : null;
  const [form, setForm] = useState<FormProducto | null>(id ? null : { ...VACIO, codigo: params.codigo ?? '' });
  const [errores, setErrores] = useState<ErroresProducto>({});
  const [conEntrada, setConEntrada] = useState(true);
  const [lote, setLote] = useState<FormLote>(LOTE_VACIO);
  const [erroresLote, setErroresLote] = useState<ErroresLote>({});
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (!id) return;
    void obtenerProducto(db, id).then((p) => {
      if (!p) return router.back();
      setForm({ codigo: p.codigo ?? '', nombre: p.nombre, categoria: p.categoria ?? 'otros', costo: texto(p.costo), precio: texto(p.precio), minimo: String(p.minimo) });
    });
  }, [db, id]);

  // Vuelve del escáner con el código leído.
  useAlCambiar(params.codigo ?? '', () => {
    if (params.codigo) setForm((f) => (f ? { ...f, codigo: params.codigo ?? f.codigo } : f));
  });

  if (!puede(id ? 'editar_producto' : 'alta_producto'))
    return (
      <Pantalla encabezado={<EncabezadoApp titulo="Producto" onAtras={() => router.back()} />}>
        <Aviso titulo="Esta acción es del dueño" mensaje="Pídele al dueño del negocio que haga el cambio." icono="lock-closed" />
      </Pantalla>
    );
  if (!form) return <Pantalla encabezado={<EncabezadoApp titulo="Editar producto" onAtras={() => router.back()} />}><Cargando filas={3} /></Pantalla>;
  const poner = (c: Partial<FormProducto>) => {
    setForm({ ...form, ...c });
    setErrores({});
  };
  const costo = aNumero(form.costo);
  const precio = aNumero(form.precio);
  const bajoCosto = Number.isFinite(costo) && Number.isFinite(precio) && precio > 0 && precio < costo;

  async function guardar() {
    if (!form) return;
    const r = validarProducto(form);
    const rl = !id && conEntrada ? validarLote({ ...lote, costo: lote.costo || form.costo }, hoyISO()) : null;
    setErrores(r.ok ? {} : r.errores);
    setErroresLote(rl && !rl.ok ? rl.errores : {});
    if (!r.ok || (rl && !rl.ok)) {
      toast({ texto: !r.ok ? 'Revisa los campos marcados en rojo.' : 'Completa la primera entrada o desactívala.', icono: 'alert-circle' });
      return;
    }
    setGuardando(true);
    try {
      if (id) {
        await actualizarProducto(db, id, r.datos);
        toast({ texto: 'Guardado correctamente.', icono: 'checkmark-circle' });
        router.back();
      } else {
        const nuevo = await crearProducto(db, r.datos);
        if (rl?.ok) await registrarEntrada(db, nuevo, rl.datos, usuario?.usuario ?? 'local');
        toast({ texto: 'Guardado correctamente.', icono: 'checkmark-circle' });
        router.replace(`/detalle/${nuevo}`);
      }
    } catch (e) {
      if (e instanceof Error && e.message === MENSAJE_CODIGO_REPETIDO) setErrores({ codigo: e.message });
      else void avisar({ titulo: 'No se pudo guardar. Intenta de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  const encabezado = <EncabezadoApp titulo={id ? 'Editar producto' : 'Nuevo producto'} subtitulo={id ? form.nombre : 'Alta rápida con el código cargado'} onAtras={() => router.back()} />;
  return (
    <Pantalla encabezado={encabezado} pie={<BotonDegradado texto={id ? 'Guardar cambios' : 'Guardar producto'} icono="checkmark" onPress={() => void guardar()} cargando={guardando} />}>
      <Aparece>
        <Hoja relleno={espacios.xl} className="gap-l">
          <TituloSeccion titulo="Datos del producto" subtitulo="Los campos con precio van en bolivianos" />
          <View className="gap-s">
            <Campo etiqueta="Código de barras" icono="barcode" placeholder="Escanea o escribe el código" value={form.codigo} onChangeText={(t) => poner({ codigo: t })} error={errores.codigo} autoCapitalize="characters" autoCorrect={false} />
            <View className="flex-row flex-wrap gap-s">
              <Pulsa onPress={() => router.push(`/escaneo-codigo-barras?para=alta${id ? `&id=${id}` : ''}`)} accessibilityLabel="Escanear el código" className="min-h-[44px] flex-row items-center gap-xs rounded-pildora bg-marca-suave px-m">
                <Ionicons name="scan" size={16} color={pal.acento} />
                <Text className="font-extra text-[13px] text-acento">Escanear</Text>
              </Pulsa>
              <Pulsa onPress={() => void siguienteCodigoInterno(db).then((c) => poner({ codigo: c }))} accessibilityLabel="Generar código interno" className="min-h-[44px] flex-row items-center gap-xs rounded-pildora bg-marca-suave px-m">
                <Ionicons name="sparkles" size={16} color={pal.acento} />
                <Text className="font-extra text-[13px] text-acento">Generar código interno</Text>
              </Pulsa>
            </View>
          </View>
          <Campo etiqueta="Nombre" icono="pricetag" placeholder="Ej.: Leche entera 1 L" value={form.nombre} onChangeText={(t) => poner({ nombre: t })} error={errores.nombre} maxLength={80} />
          <View className="gap-s">
            <Text className="font-extra text-[14px] text-tinta">Categoría</Text>
            <Chips<string> etiqueta="Categoría" valor={form.categoria} onCambiar={(c) => poner({ categoria: c })} opciones={CATEGORIAS.map((c) => ({ valor: c, texto: NOMBRE_CATEGORIA[c] }))} />
            {errores.categoria ? <Text className="text-[13px] font-negrita text-peligro dark:text-peligro-claro">{errores.categoria}</Text> : null}
          </View>
          <View className="flex-row flex-wrap gap-m">
            <View className="min-w-[140px] flex-1">
              <Campo etiqueta="Costo (Bs)" icono="cash" placeholder="Ej.: 6,20" keyboardType="decimal-pad" value={form.costo} onChangeText={(t) => poner({ costo: t })} error={errores.costo} />
            </View>
            <View className="min-w-[140px] flex-1">
              <Campo etiqueta="Precio de venta (Bs)" icono="pricetags" placeholder="Ej.: 8" keyboardType="decimal-pad" value={form.precio} onChangeText={(t) => poner({ precio: t })} error={errores.precio} />
            </View>
          </View>
          {bajoCosto ? (
            <View className="flex-row items-center gap-s rounded-campo bg-alerta-suave p-m" accessibilityLiveRegion="polite">
              <Ionicons name="warning" size={18} color={pal.alerta} />
              <Text className="flex-1 text-[13px] font-negrita text-alerta dark:text-alerta-claro">El precio es menor que el costo: pierdes {bs(costo - precio)} por unidad.</Text>
            </View>
          ) : null}
          <Campo etiqueta="Stock mínimo" icono="trending-down" placeholder="Ej.: 10" keyboardType="number-pad" value={form.minimo} onChangeText={(t) => poner({ minimo: t })} error={errores.minimo} ayuda="Con esta cantidad o menos, aparece «Por agotarse»." />
        </Hoja>
      </Aparece>
      {id ? null : (
        <Aparece indice={1}>
          <Hoja relleno={espacios.xl} className="gap-m">
            <Interruptor icono="layers" texto="Cargar la primera entrada" detalle="Crea el lote con su cantidad y vencimiento" valor={conEntrada} onCambiar={setConEntrada} />
            {conEntrada ? <CamposLote valor={{ ...lote, costo: lote.costo || form.costo }} onCambiar={setLote} errores={erroresLote} /> : null}
          </Hoja>
        </Aparece>
      )}
    </Pantalla>
  );
}
