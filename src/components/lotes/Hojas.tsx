/** Hojas inferiores de lotes: entrada de mercadería (HU-02) y baja (HU-06). */
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { View } from 'react-native';

import { useSesion } from '../../auth';
import { registrarBaja, registrarEntrada, type Lote } from '../../db/lotes';
import { bs, hoyISO, numero } from '../../lib/format';
import { aNumero, MOTIVOS_BAJA, NOMBRE_MOTIVO, validarLote, type ErroresLote, type FormLote } from '../../lib/producto';
import { Text } from '../Texto';
import { BotonDegradado, Campo, Chips, HojaApp, useAlCambiar, useDialogos } from '../ui';
import { CamposLote, LOTE_VACIO } from './CamposLote';

type Entrada = { visible: boolean; productoId: number; nombre: string; costo: number; onCerrar: () => void; onListo: () => void };

export function HojaEntrada({ visible, productoId, nombre, costo, onCerrar, onListo }: Entrada) {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { toast, avisar } = useDialogos();
  const [form, setForm] = useState<FormLote>(LOTE_VACIO);
  const [errores, setErrores] = useState<ErroresLote>({});
  const [guardando, setGuardando] = useState(false);

  useAlCambiar(`${visible}|${costo}`, () => {
    if (visible) {
      setForm({ ...LOTE_VACIO, costo: String(costo).replace('.', ',') });
      setErrores({});
    }
  });

  async function guardar() {
    const r = validarLote(form, hoyISO());
    if (!r.ok) return setErrores(r.errores);
    setGuardando(true);
    try {
      await registrarEntrada(db, productoId, r.datos, usuario?.usuario ?? 'local');
      toast({ texto: `Lote de ${numero(r.datos.cantidad)} unidades creado`, icono: 'layers' });
      onListo();
    } catch {
      void avisar({ titulo: 'No se pudo guardar. Intenta de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  return (
    <HojaApp visible={visible} titulo="Cargar entrada" subtitulo={nombre} onCerrar={onCerrar}>
      <View className="gap-l pt-m">
        <CamposLote valor={form} onCambiar={(v) => (setForm(v), setErrores({}))} errores={errores} />
        <BotonDegradado texto="Guardar entrada" icono="checkmark" onPress={() => void guardar()} cargando={guardando} />
      </View>
    </HojaApp>
  );
}

type Baja = { lote: (Lote & { nombre?: string }) | null; onCerrar: () => void; onListo: () => void };

export function HojaBaja({ lote, onCerrar, onListo }: Baja) {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { toast, confirmar } = useDialogos();
  const [cantidad, setCantidad] = useState('');
  const [motivo, setMotivo] = useState<string>('vencido');
  const [error, setError] = useState<string | null>(null);

  useAlCambiar(lote ? `${lote.id}|${lote.cantidad}` : '', () => {
    if (lote) {
      setCantidad(String(lote.cantidad));
      setMotivo(lote.vence && lote.vence < hoyISO() ? 'vencido' : 'danado');
      setError(null);
    }
  });

  async function guardar() {
    if (!lote) return;
    const n = aNumero(cantidad);
    if (!cantidad.trim()) return setError('Completa este campo');
    if (!Number.isInteger(n) || n <= 0) return setError('Usa un número entero mayor a cero');
    if (n > lote.cantidad) return setError(`En el lote quedan ${lote.cantidad}`);
    const ok = await confirmar({ titulo: `¿Dar de baja ${numero(n)} unidades?`, mensaje: `Se descuentan del lote y ${bs(n * lote.costo)} cuentan como pérdida en el reporte.`, icono: 'trash-outline', textoAceptar: 'Dar de baja', peligro: true });
    if (!ok) return;
    try {
      await registrarBaja(db, lote.id, n, motivo, usuario?.usuario ?? 'local');
      toast({ texto: `Baja registrada: ${numero(n)} unidades`, icono: 'trash' });
      onListo();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo guardar. Intenta de nuevo.');
    }
  }

  return (
    <HojaApp visible={!!lote} titulo="Dar de baja" subtitulo={lote ? `${lote.nombre ?? 'Lote'} · quedan ${lote.cantidad}` : undefined} onCerrar={onCerrar}>
      <View className="gap-l pt-m">
        <Campo etiqueta="Cantidad" icono="cube" keyboardType="number-pad" value={cantidad} onChangeText={(t) => (setCantidad(t), setError(null))} error={error} />
        <View className="gap-s">
          <Text className="font-extra text-[14px] text-tinta">Motivo</Text>
          <Chips<string> etiqueta="Motivo de la baja" valor={motivo} onCambiar={setMotivo} opciones={MOTIVOS_BAJA.map((m) => ({ valor: m, texto: NOMBRE_MOTIVO[m] }))} />
        </View>
        <BotonDegradado texto="Registrar baja" icono="trash-outline" variante="peligro" onPress={() => void guardar()} />
      </View>
    </HojaApp>
  );
}
