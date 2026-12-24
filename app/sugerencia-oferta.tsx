import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Image, View } from 'react-native';

import { useSesion } from '../src/auth';
import { estadoLote } from '../src/components/lotes/tonos';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, BotonDegradado, BotonRedondo, Campo, Cargando, EncabezadoApp, FilaDato, Hoja, Insignia, Pantalla, Pulsa, Separador, TituloSeccion, useDialogos } from '../src/components/ui';
import { aplicarOferta, listarLotes, obtenerLote, type LoteConProducto } from '../src/db/lotes';
import { listarReglas, type Regla } from '../src/db/reglas';
import { bs, hoyISO } from '../src/lib/format';
import { diasRestantes, MENSAJE_BAJO_COSTO, sugerirOferta } from '../src/lib/inventario';
import { aNumero } from '../src/lib/producto';
import { imagenCategoria, imagenes } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';
import { espacios } from '../src/ui/tokens';

/** Sugerencia de oferta (HU-05): descuento según los días restantes del lote. RP-05: avisa si baja del costo. */
export default function Sugerencia() {
  const db = useSQLiteContext();
  const pal = usePaleta();
  const { puede } = useSesion();
  const { confirmar, toast, avisar } = useDialogos();
  const params = useLocalSearchParams<{ lote?: string }>();
  const [lote, setLote] = useState<LoteConProducto | null | undefined>(undefined);
  const [lista, setLista] = useState<LoteConProducto[]>([]);
  const [reglas, setReglas] = useState<Regla[]>([]);
  const [precio, setPrecio] = useState('');
  const [error, setError] = useState<string | null>(null);
  const hoy = hoyISO();

  const cargar = useCallback(async () => {
    const r = await listarReglas(db);
    setReglas(r);
    if (params.lote) {
      const l = await obtenerLote(db, Number(params.lote));
      setLote(l);
      if (l) setPrecio(String(l.precio_oferta ?? sugerirOferta({ precio: l.precio, costo: l.costo, dias: diasRestantes(l.vence, hoyISO()) ?? 999, reglas: r }).precioSugerido).replace('.', ','));
    } else {
      setLista(await listarLotes(db, 'alerta'));
      setLote(null);
    }
  }, [db, params.lote]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const volver = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const acciones = puede('reglas_oferta') ? <BotonRedondo icono="options-outline" etiqueta="Reglas de oferta" onPress={() => router.push('/reglas-oferta')} /> : undefined;

  if (lote === undefined) return <Pantalla encabezado={<EncabezadoApp titulo="Oferta sugerida" onAtras={volver} />}><Cargando filas={3} /></Pantalla>;

  if (!lote) {
    return (
      <Pantalla encabezado={<EncabezadoApp titulo="Ofertas sugeridas" subtitulo="Lotes en alerta y su descuento" onAtras={volver} acciones={acciones} />}>
        {lista.length === 0 ? (
          <Aviso titulo="No hay lotes en alerta" mensaje="Cuando un lote se acerque a su vencimiento, aquí verás el descuento sugerido para venderlo a tiempo." imagen={imagenes.ilustraciones.oferta} />
        ) : (
          <Aparece>
            <Hoja relleno={espacios.l}>
              <TituloSeccion titulo="Toca un lote para aplicar la oferta" subtitulo={`Reglas: ${reglas.map((r) => `${r.descuento} % a ${r.dias} días`).join(' · ')}`} />
              {lista.map((l, i) => {
                const s = sugerirOferta({ precio: l.precio, costo: l.costo, dias: diasRestantes(l.vence, hoy) ?? 999, reglas });
                const e = estadoLote(l.vence, l.cantidad, hoy);
                return (
                  <View key={l.id}>
                    {i > 0 ? <Separador /> : null}
                    <Pulsa onPress={() => router.push(`/sugerencia-oferta?lote=${l.id}`)} accessibilityLabel={`${l.nombre}, ${e.texto}, sugerido ${bs(s.precioSugerido)}`} className="min-h-[60px] flex-row items-center gap-m py-s">
                      <Image source={imagenCategoria(l.categoria)} style={{ width: 42, height: 42 }} resizeMode="contain" accessibilityIgnoresInvertColors />
                      <View className="flex-1 gap-[3px]">
                        <Text className="font-extra text-[14.5px] text-tinta" numberOfLines={1}>
                          {l.nombre}
                        </Text>
                        <View className="flex-row flex-wrap gap-[6px]">
                          <Insignia texto={e.texto} tono={e.tono} icono="alarm" />
                          {l.precio_oferta != null ? <Insignia texto="Oferta aplicada" tono="exito" icono="checkmark" /> : null}
                        </View>
                      </View>
                      <View className="items-end">
                        <Text className="text-[12px] text-gris line-through">{bs(l.precio)}</Text>
                        <Text className={`font-extra text-[16px] ${s.bajoCosto ? 'text-peligro dark:text-peligro-claro' : 'text-acento'}`}>{bs(l.precio_oferta ?? s.precioSugerido)}</Text>
                      </View>
                    </Pulsa>
                  </View>
                );
              })}
            </Hoja>
          </Aparece>
        )}
      </Pantalla>
    );
  }

  const dias = diasRestantes(lote.vence, hoy);
  const s = sugerirOferta({ precio: lote.precio, costo: lote.costo, dias: dias ?? 999, reglas });
  const elegido = aNumero(precio);
  const bajoCosto = Number.isFinite(elegido) && elegido < lote.costo;
  const e = estadoLote(lote.vence, lote.cantidad, hoy);

  async function aplicar() {
    if (!lote) return;
    if (!Number.isFinite(elegido) || elegido <= 0) return setError('Escribe un precio mayor a cero');
    if (elegido > lote.precio) return setError('La oferta no puede ser mayor al precio normal');
    if (bajoCosto) {
      const ok = await confirmar({ titulo: 'El precio queda debajo del costo', mensaje: `Pierdes ${bs(lote.costo - elegido)} por unidad, pero recuperas parte de lo que se perdería al vencer. ¿Aplicar igual?`, icono: 'warning-outline', textoAceptar: 'Aplicar igual', peligro: true });
      if (!ok) return;
    }
    await aplicarOferta(db, lote.id, elegido);
    toast({ texto: `Oferta aplicada: ${bs(elegido)}`, icono: 'pricetag', accion: { texto: 'Deshacer', onPress: () => void aplicarOferta(db, lote.id, lote.precio_oferta).then(cargar) } });
    await cargar();
  }

  async function quitar() {
    if (!lote) return;
    await aplicarOferta(db, lote.id, null);
    toast({ texto: 'Oferta quitada', icono: 'close-circle' });
    await cargar().catch(() => avisar({ titulo: 'No se pudo guardar. Intenta de nuevo.', tipo: 'error' }));
  }

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Oferta sugerida" subtitulo={lote.nombre} onAtras={volver} acciones={acciones} />}>
      <Aparece>
        <Hoja relleno={espacios.xl} curva className="gap-l">
          <View className="flex-row items-center gap-l">
            <Image source={imagenes.ilustraciones.oferta} style={{ width: 90, height: 90 }} resizeMode="contain" accessibilityIgnoresInvertColors />
            <View className="flex-1 gap-xs">
              <Insignia texto={e.texto} tono={e.tono} icono="alarm" />
              <Text className="text-[13px] text-gris">{s.regla ? `Regla: ${s.descuento} % de descuento a ${s.regla.dias} días o menos` : 'Ninguna regla cubre estos días'}</Text>
              <View className="flex-row items-end gap-s">
                <Text className="font-extra text-[30px] text-tinta">{bs(s.precioSugerido)}</Text>
                <Text className="pb-[6px] text-[14px] text-gris line-through">{bs(lote.precio)}</Text>
              </View>
            </View>
          </View>
          {s.bajoCosto ? (
            <View className="flex-row items-center gap-s rounded-campo bg-peligro-suave p-m" accessibilityLiveRegion="polite">
              <Ionicons name="warning" size={18} color={pal.peligro} />
              <Text className="flex-1 text-[13px] font-negrita text-peligro dark:text-peligro-claro">{MENSAJE_BAJO_COSTO}: queda {bs(-s.margen)} debajo del costo por unidad.</Text>
            </View>
          ) : null}
        </Hoja>
      </Aparece>
      <Aparece indice={1}>
        <Hoja relleno={espacios.l}>
          <TituloSeccion titulo="El lote" />
          <FilaDato etiqueta="Quedan" valor={`${lote.cantidad} unidades`} />
          <FilaDato etiqueta="Costo por unidad" valor={bs(lote.costo)} />
          <FilaDato etiqueta="Ganancia con la oferta" valor={bs(s.margen)} color={s.margen < 0 ? pal.peligro : undefined} />
          <FilaDato etiqueta="Si se vende todo" valor={bs(lote.cantidad * s.precioSugerido)} destacado />
          <FilaDato etiqueta="Si vence sin venderse, pierdes" valor={bs(lote.cantidad * lote.costo)} color={pal.peligro} separador={false} />
        </Hoja>
      </Aparece>
      {puede('aplicar_oferta') ? (
        <Aparece indice={2}>
          <Hoja relleno={espacios.xl} className="gap-l">
            <TituloSeccion titulo="Aplicar la oferta" subtitulo="Las ventas de este lote salen con este precio" />
            <Campo etiqueta="Precio de oferta (Bs)" icono="pricetag" keyboardType="decimal-pad" value={precio} onChangeText={(t) => (setPrecio(t), setError(null))} error={error} ayuda={bajoCosto ? 'Queda debajo del costo: se te pedirá confirmar.' : undefined} />
            <BotonDegradado texto={lote.precio_oferta != null ? 'Cambiar la oferta' : 'Aplicar oferta'} icono="pricetag-outline" onPress={() => void aplicar()} />
            {lote.precio_oferta != null ? <BotonDegradado texto="Quitar la oferta" icono="close-circle-outline" variante="contorno" onPress={() => void quitar()} /> : null}
          </Hoja>
        </Aparece>
      ) : (
        <Text className="px-s text-center text-[13px] text-gris">Las ofertas las aplica el dueño. Cuéntale de este lote.</Text>
      )}
    </Pantalla>
  );
}
