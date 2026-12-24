import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo, useState } from 'react';
import { Image, View } from 'react-native';

import { useSesion } from '../src/auth';
import { FilaLote } from '../src/components/lotes/FilaLote';
import { HojaBaja } from '../src/components/lotes/Hojas';
import { NOMBRE_TRAMO } from '../src/components/lotes/tonos';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, Cargando, Chips, EncabezadoApp, Hoja, Interruptor, Pantalla, Separador, TituloSeccion, useDialogos } from '../src/components/ui';
import { listarLotes, type LoteConProducto } from '../src/db/lotes';
import { leerDiasAlerta } from '../src/db/reglas';
import { bs, hoyISO } from '../src/lib/format';
import { diasRestantes, tramoAlerta, type Tramo } from '../src/lib/inventario';
import { avisoDisponible, cancelarAvisoDiario, HORA_AVISO, programarAvisoDiario } from '../src/lib/notificaciones';
import { imagenes } from '../src/ui/imagenes';
import { usePreferencias } from '../src/ui/preferencias';
import { espacios } from '../src/ui/tokens';

type Filtro = 'todos' | Tramo;
const ORDEN: Tramo[] = ['vencido', 7, 15, 30];

/** Alertas por días restantes (HU-03): tramos de 30, 15 y 7 días y vencidos, con aviso local. RP-03: un lote sin existencias no alerta. */
export default function Alertas() {
  const db = useSQLiteContext();
  const { puede } = useSesion();
  const { toast, avisar } = useDialogos();
  const prefs = usePreferencias();
  const params = useLocalSearchParams<{ tramo?: string }>();
  const [filtro, setFiltro] = useState<Filtro>(params.tramo === 'vencido' ? 'vencido' : 'todos');
  const [lotes, setLotes] = useState<(LoteConProducto & { tramo: Tramo })[] | null>(null);
  const [diasAlerta, setDiasAlerta] = useState(30);
  const [baja, setBaja] = useState<LoteConProducto | null>(null);

  const cargar = useCallback(async () => {
    const hoy = hoyISO();
    const d = await leerDiasAlerta(db);
    const [alerta, vencidos] = await Promise.all([listarLotes(db, 'alerta'), listarLotes(db, 'vencidos')]);
    setDiasAlerta(d);
    setLotes([...vencidos, ...alerta].map((l) => ({ ...l, tramo: tramoAlerta(diasRestantes(l.vence, hoy), d) as Tramo })).filter((l) => l.tramo != null && l.cantidad > 0));
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const grupos = useMemo(() => ORDEN.map((t) => ({ tramo: t, lista: (lotes ?? []).filter((l) => l.tramo === t) })), [lotes]);
  const cuenta = (t: Tramo) => grupos.find((g) => g.tramo === t)?.lista.length ?? 0;
  const enRiesgo = (lotes ?? []).filter((l) => l.tramo !== 'vencido').reduce((s, l) => s + l.cantidad * l.costo, 0);

  async function alternarAviso(v: boolean) {
    if (!v) {
      await cancelarAvisoDiario();
      prefs.cambiar('avisoLocal', false);
      return toast({ texto: 'Recordatorio diario apagado', icono: 'notifications-off' });
    }
    const ok = await programarAvisoDiario(cuenta(7), cuenta('vencido'));
    if (!ok) return void avisar({ titulo: 'Sin permiso de avisos', mensaje: 'Permite las notificaciones de StockScan en los ajustes del teléfono para recibir el recordatorio.', tipo: 'aviso' });
    prefs.cambiar('avisoLocal', true);
    toast({ texto: `Te avisaremos todos los días a las ${HORA_AVISO}:00`, icono: 'notifications' });
  }

  const abrir = (l: LoteConProducto & { tramo: Tramo }) => (l.tramo === 'vencido' ? (puede('registrar_baja') ? setBaja(l) : router.push(`/detalle/${l.producto_id}`)) : router.push(`/sugerencia-oferta?lote=${l.id}`));
  const encabezado = <EncabezadoApp titulo="Alertas" subtitulo={`Lotes que vencen en ${diasAlerta} días o menos`} onAtras={router.canGoBack() ? () => router.back() : undefined} />;

  return (
    <Pantalla encabezado={encabezado} barra="alertas">
      {!lotes ? (
        <Cargando filas={4} />
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.xl} curva className="gap-m">
              <View className="flex-row items-center gap-l">
                <Image source={imagenes.ilustraciones.vencimiento} style={{ width: 84, height: 84 }} resizeMode="contain" accessibilityIgnoresInvertColors />
                <View className="flex-1 gap-xs">
                  <Text className="text-[13px] text-gris">Mercadería en riesgo (al costo)</Text>
                  <Text className="font-extra text-[26px] text-tinta">{bs(enRiesgo)}</Text>
                  <Text className="text-[13px] text-gris">
                    {cuenta(7)} urgentes · {cuenta('vencido')} vencidos por dar de baja
                  </Text>
                </View>
              </View>
              <Chips<Filtro>
                etiqueta="Tramo de alerta"
                deslizable
                valor={filtro}
                onCambiar={setFiltro}
                opciones={[
                  { valor: 'todos', texto: 'Todos', contador: lotes.length },
                  { valor: 7, texto: '7 días', contador: cuenta(7) },
                  { valor: 15, texto: '15 días', contador: cuenta(15) },
                  { valor: 30, texto: `${diasAlerta} días`, contador: cuenta(30) },
                  { valor: 'vencido', texto: 'Vencidos', contador: cuenta('vencido') },
                ]}
              />
            </Hoja>
          </Aparece>
          {lotes.length === 0 ? (
            <Aparece indice={1}>
              <Aviso titulo="Nada por vencer" mensaje={`Ningún lote con existencias vence en los próximos ${diasAlerta} días. Los lotes agotados no alertan.`} imagen={imagenes.vacios.alertas} />
            </Aparece>
          ) : (
            grupos
              .filter((g) => g.lista.length && (filtro === 'todos' || filtro === g.tramo))
              .map((g, n) => (
                <Aparece key={String(g.tramo)} indice={n + 1}>
                  <Hoja relleno={espacios.l}>
                    <TituloSeccion titulo={NOMBRE_TRAMO[String(g.tramo)]} subtitulo={g.tramo === 'vencido' ? 'Dales de baja para que el stock sea real' : 'Toca un lote para ver la oferta sugerida'} />
                    {g.lista.map((l, i) => (
                      <View key={l.id}>
                        {i > 0 ? <Separador /> : null}
                        <FilaLote lote={l} conNombre diasAlerta={diasAlerta} onPress={() => abrir(l)} />
                      </View>
                    ))}
                  </Hoja>
                </Aparece>
              ))
          )}
          <Aparece indice={5}>
            <Hoja relleno={espacios.l} className="gap-s">
              <TituloSeccion titulo="Aviso local" subtitulo="Un recordatorio en el teléfono, sin internet" />
              {avisoDisponible ? (
                <Interruptor icono="notifications" texto={`Recordarme a las ${HORA_AVISO}:00`} detalle="Todos los días, con los lotes que vencen pronto" valor={prefs.avisoLocal} onCambiar={(v) => void alternarAviso(v)} />
              ) : (
                <Text className="text-[13.5px] text-gris">El recordatorio diario funciona en la app del teléfono. En el navegador, mira la campana del inicio.</Text>
              )}
            </Hoja>
          </Aparece>
        </>
      )}
      <HojaBaja lote={baja} onCerrar={() => setBaja(null)} onListo={() => (setBaja(null), void cargar())} />
    </Pantalla>
  );
}
