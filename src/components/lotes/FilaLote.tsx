import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import type { Lote } from '../../db/lotes';
import { fechaCorta } from '../../lib/fechas';
import { bs, hoyISO, numero } from '../../lib/format';
import { usePaleta } from '../../ui/paleta';
import { Text } from '../Texto';
import { Insignia, Pulsa } from '../ui';
import { estadoLote } from './tonos';

type Props = { lote: Lote & { nombre?: string }; onPress?: () => void; diasAlerta?: number; primero?: boolean; conNombre?: boolean };

/** Fila de lote: vencimiento con su tono, cantidad que queda de la que entró, costo y oferta. */
export function FilaLote({ lote: l, onPress, diasAlerta, primero, conNombre }: Props) {
  const pal = usePaleta();
  const e = estadoLote(l.vence, l.cantidad, hoyISO(), diasAlerta);
  const titulo = conNombre && l.nombre ? l.nombre : l.vence ? `Vence ${fechaCorta(l.vence)}` : 'Sin vencimiento';
  return (
    <Pulsa onPress={onPress} disabled={!onPress} accessibilityLabel={`${titulo}, ${e.texto}, quedan ${numero(l.cantidad)}`} className="min-h-[60px] flex-row items-center gap-m py-s">
      <View className={`h-[44px] w-[44px] items-center justify-center rounded-icono ${e.tono === 'peligro' ? 'bg-peligro-suave' : e.tono === 'alerta' ? 'bg-alerta-suave' : e.tono === 'aviso' ? 'bg-aviso-suave' : 'bg-marca-suave'}`}>
        <Ionicons name={l.cantidad === 0 ? 'archive-outline' : l.vence ? 'calendar' : 'infinite'} size={22} color={e.tono === 'peligro' ? pal.peligro : e.tono === 'alerta' ? pal.alerta : e.tono === 'aviso' ? pal.aviso : pal.acento} />
      </View>
      <View className="flex-1 gap-[3px]">
        <Text className="font-extra text-[14.5px] text-tinta" numberOfLines={1}>
          {titulo}
        </Text>
        <Text className="text-[12.5px] text-gris" numberOfLines={1}>
          {conNombre && l.vence ? `Vence ${fechaCorta(l.vence)} · ` : ''}Entró {fechaCorta(l.ingreso)} · {numero(l.cantidad_inicial)} u. · costo {bs(l.costo)}
        </Text>
        <View className="flex-row flex-wrap gap-[6px]">
          <Insignia texto={e.texto} tono={e.tono} icono={e.tono === 'exito' ? 'checkmark-circle' : 'alarm'} />
          {l.precio_oferta != null && l.cantidad > 0 ? <Insignia texto={`Oferta ${bs(l.precio_oferta)}`} tono="aviso" icono="pricetag" /> : null}
          {primero ? <Insignia texto="Sale primero" tono="marca" icono="arrow-forward-circle" /> : null}
        </View>
      </View>
      <View className="items-end">
        <Text className="font-extra text-[18px] text-tinta">{numero(l.cantidad)}</Text>
        <Text className="text-[11.5px] text-gris">quedan</Text>
      </View>
      {onPress ? <Ionicons name="chevron-forward" size={18} color={pal.gris} /> : null}
    </Pulsa>
  );
}
