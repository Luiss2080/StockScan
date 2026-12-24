import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { View } from 'react-native';

import { useSesion } from '../src/auth';
import { Text } from '../src/components/Texto';
import { Aparece, BotonDegradado, Campo, Cargando, ContadorMonto, EncabezadoApp, FilaDato, Hoja, Insignia, OpcionHoja, Pantalla, Separador, TituloSeccion, useDialogos } from '../src/components/ui';
import { anularVenta, cerrarDia, lineasDeVenta, listarCierres, listarVentas, resumenDia, type Cierre, type Venta } from '../src/db/ventas';
import { fechaCorta, tituloDia } from '../src/lib/fechas';
import { bs, hoyISO } from '../src/lib/format';
import { diferenciaCierre } from '../src/lib/inventario';
import { aNumero } from '../src/lib/producto';
import { espacios } from '../src/ui/tokens';

type Datos = { total: number; ventas: number; cierre: Cierre | null; lista: Venta[]; cierres: Cierre[] };
const hora = (iso: string) => iso.slice(11, 16);
const tonoDiferencia = (d: number) => (d === 0 ? 'exito' : d < 0 ? 'peligro' : 'aviso');
const textoDiferencia = (d: number) => (d === 0 ? 'Cuadra justo' : d < 0 ? `Faltan ${bs(-d)}` : `Sobran ${bs(d)}`);

/** Cierre diario (BACKLOG): ventas del día contra el efectivo contado, con su diferencia. Las ventas se anulan antes de cerrar. */
export default function CierreDiario() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { confirmar, avisar, toast } = useDialogos();
  const [datos, setDatos] = useState<Datos | null>(null);
  const [efectivo, setEfectivo] = useState('');
  const [nota, setNota] = useState('');
  const [error, setError] = useState<string | null>(null);
  const hoy = hoyISO();

  const cargar = useCallback(async () => {
    const [r, lista, cierres] = await Promise.all([resumenDia(db, hoy), listarVentas(db, hoy), listarCierres(db, 14)]);
    setDatos({ ...r, lista, cierres: cierres.filter((c) => c.fecha !== hoy) });
  }, [db, hoy]);
  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  async function anular(v: Venta) {
    const lineas = await lineasDeVenta(db, v.id);
    const ok = await confirmar({ titulo: `¿Anular la venta de ${bs(v.total)}?`, mensaje: `${lineas.map((l) => `${l.cantidad} × ${l.nombre}`).join(', ')}. Las unidades vuelven a sus lotes.`, icono: 'arrow-undo-outline', textoAceptar: 'Anular venta', peligro: true });
    if (!ok) return;
    try {
      await anularVenta(db, v.id);
      toast({ texto: 'Venta anulada', icono: 'arrow-undo' });
      await cargar();
    } catch (e) {
      void avisar({ titulo: e instanceof Error ? e.message : 'No se pudo anular', tipo: 'error' });
    }
  }

  async function cerrar() {
    if (!datos) return;
    const n = aNumero(efectivo);
    if (!efectivo.trim()) return setError('Completa este campo');
    if (!Number.isFinite(n) || n < 0) return setError('Escribe un monto válido');
    const d = diferenciaCierre(datos.total, n);
    const ok = await confirmar({ titulo: '¿Cerrar la caja de hoy?', mensaje: `${textoDiferencia(d)}. Después del cierre ya no se pueden anular las ventas de hoy.`, icono: 'lock-closed-outline', textoAceptar: 'Cerrar caja' });
    if (!ok) return;
    try {
      await cerrarDia(db, n, usuario?.usuario ?? 'local', nota.trim() || null, hoy);
      toast({ texto: 'Caja cerrada', icono: 'lock-closed' });
      await cargar();
    } catch (e) {
      void avisar({ titulo: e instanceof Error ? e.message : 'No se pudo cerrar', tipo: 'error' });
    }
  }

  const contado = aNumero(efectivo);
  const encabezado = <EncabezadoApp titulo="Cierre de caja" subtitulo={tituloDia(hoy, hoy)} onAtras={() => (router.canGoBack() ? router.back() : router.replace('/'))} />;
  if (!datos) return <Pantalla encabezado={encabezado}><Cargando filas={3} /></Pantalla>;
  const c = datos.cierre;

  return (
    <Pantalla encabezado={encabezado}>
      <Aparece>
        <Hoja relleno={espacios.xl} curva className="gap-m">
          <Text className="text-[13px] text-gris">Vendido hoy · {datos.ventas} {datos.ventas === 1 ? 'venta' : 'ventas'}</Text>
          <ContadorMonto valor={datos.total} formato={bs} className="font-extra text-[32px] text-tinta" />
          {c ? (
            <View className="gap-s">
              <Insignia texto="Caja cerrada" tono="exito" icono="lock-closed" />
              <FilaDato etiqueta="Efectivo contado" valor={bs(c.efectivo)} />
              <FilaDato etiqueta="Diferencia" valor={textoDiferencia(c.diferencia)} color={c.diferencia < 0 ? '#DC2626' : undefined} separador={!!c.nota} />
              {c.nota ? <Text className="text-[13px] text-gris">Nota: {c.nota}</Text> : null}
            </View>
          ) : (
            <View className="gap-m">
              <Campo etiqueta="Efectivo contado (Bs)" icono="cash" keyboardType="decimal-pad" placeholder="Lo que hay en la caja" value={efectivo} onChangeText={(t) => (setEfectivo(t), setError(null))} error={error} />
              {efectivo.trim() && Number.isFinite(contado) ? <Insignia texto={textoDiferencia(diferenciaCierre(datos.total, contado))} tono={tonoDiferencia(diferenciaCierre(datos.total, contado))} icono="calculator" /> : null}
              <Campo etiqueta="Nota (opcional)" icono="create" placeholder="Ej.: se pagó al proveedor de pan" value={nota} onChangeText={setNota} maxLength={140} />
              <BotonDegradado texto="Cerrar caja" icono="lock-closed-outline" onPress={() => void cerrar()} />
            </View>
          )}
        </Hoja>
      </Aparece>
      <Aparece indice={1}>
        <Hoja relleno={espacios.m}>
          <View className="px-s pt-s">
            <TituloSeccion titulo="Ventas de hoy" subtitulo={c ? 'El día ya está cerrado' : 'Toca una venta para anularla'} />
          </View>
          {datos.lista.length === 0 ? <Text className="p-m text-[13.5px] text-gris">Todavía no hay ventas hoy.</Text> : null}
          {datos.lista.map((v, i) => (
            <View key={v.id}>
              {i > 0 ? <Separador /> : null}
              <OpcionHoja icono="receipt" texto={`${bs(v.total)} · ${v.unidades} u.`} detalle={`${hora(v.fecha)} · ${v.items} ${v.items === 1 ? 'producto' : 'productos'}${v.registrado_por ? ` · ${v.registrado_por}` : ''}`} onPress={c ? undefined : () => void anular(v)} />
            </View>
          ))}
        </Hoja>
      </Aparece>
      {datos.cierres.length ? (
        <Aparece indice={2}>
          <Hoja relleno={espacios.l}>
            <TituloSeccion titulo="Cierres anteriores" />
            {datos.cierres.map((x, i) => (
              <FilaDato key={x.id} etiqueta={`${fechaCorta(x.fecha)} · ${bs(x.total)}`} valor={textoDiferencia(x.diferencia)} color={x.diferencia < 0 ? '#DC2626' : undefined} separador={i < datos.cierres.length - 1} />
            ))}
          </Hoja>
        </Aparece>
      ) : null}
    </Pantalla>
  );
}
