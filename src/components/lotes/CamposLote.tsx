import { View } from 'react-native';

import { sumarDias } from '../../lib/fechas';
import { hoyISO } from '../../lib/format';
import type { ErroresLote, FormLote } from '../../lib/producto';
import { Text } from '../Texto';
import { Campo, Chips, Interruptor, SelectorFecha } from '../ui';

type Props = { valor: FormLote; onCambiar: (v: FormLote) => void; errores: ErroresLote };

const ATAJOS = [
  { valor: 30, texto: '1 mes' },
  { valor: 90, texto: '3 meses' },
  { valor: 180, texto: '6 meses' },
  { valor: 365, texto: '1 año' },
];

/** Campos de una entrada de mercadería (HU-02): cantidad, costo y vencimiento (o «no vence»). */
export function CamposLote({ valor: v, onCambiar, errores }: Props) {
  const hoy = hoyISO();
  const poner = (c: Partial<FormLote>) => onCambiar({ ...v, ...c });
  return (
    <View className="gap-l">
      <View className="flex-row flex-wrap gap-m">
        <View className="min-w-[150px] flex-1">
          <Campo etiqueta="Cantidad que entra" icono="cube" placeholder="Ej.: 24" keyboardType="number-pad" value={v.cantidad} onChangeText={(t) => poner({ cantidad: t })} error={errores.cantidad} />
        </View>
        <View className="min-w-[150px] flex-1">
          <Campo etiqueta="Costo por unidad (Bs)" icono="cash" placeholder="Ej.: 6,20" keyboardType="decimal-pad" value={v.costo} onChangeText={(t) => poner({ costo: t })} error={errores.costo} />
        </View>
      </View>
      <Interruptor icono="infinite" texto="Este producto no vence" detalle="Limpieza, pilas, velas…" valor={v.sinVencimiento} onCambiar={(s) => poner({ sinVencimiento: s })} />
      {v.sinVencimiento ? null : (
        <View className="gap-s">
          <SelectorFecha etiqueta="Fecha de vencimiento" valor={v.vence || null} onCambiar={(d) => poner({ vence: d ?? '' })} minimo={hoy} maximo={sumarDias(hoy, 365 * 5)} />
          <Chips<number> etiqueta="Vence en" valor={null} onCambiar={(d) => poner({ vence: sumarDias(hoy, d) })} opciones={ATAJOS} />
          {errores.vence ? (
            <Text className="text-[13px] font-negrita text-peligro dark:text-peligro-claro" accessibilityLiveRegion="polite">
              {errores.vence}
            </Text>
          ) : null}
        </View>
      )}
    </View>
  );
}

export const LOTE_VACIO: FormLote = { cantidad: '', vence: '', costo: '', sinVencimiento: false };
