import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import type { Movimiento } from '../../db/reportes';
import { bs, numero } from '../../lib/format';
import { NOMBRE_MOTIVO } from '../../lib/producto';
import { usePaleta } from '../../ui/paleta';
import { Text } from '../Texto';
import { Pulsa } from '../ui';

const hora = (iso: string) => {
  const f = new Date(iso);
  return `${String(f.getDate()).padStart(2, '0')}/${String(f.getMonth() + 1).padStart(2, '0')} · ${String(f.getHours()).padStart(2, '0')}:${String(f.getMinutes()).padStart(2, '0')}`;
};

/** Fila del historial: entrada (verde), venta (marca) o baja (rojo), con cantidad, monto y quién la hizo. */
export function FilaMovimiento({ movimiento: m, onPress, sinNombre }: { movimiento: Movimiento; onPress?: () => void; sinNombre?: boolean }) {
  const pal = usePaleta();
  const tipo = {
    entrada: { icono: 'arrow-down-circle' as const, color: pal.exito, fondo: 'bg-exito-suave', texto: 'Entrada', signo: '+' },
    venta: { icono: 'cart' as const, color: pal.acento, fondo: 'bg-marca-suave', texto: 'Venta', signo: '-' },
    baja: { icono: 'trash' as const, color: pal.peligro, fondo: 'bg-peligro-suave', texto: `Baja · ${NOMBRE_MOTIVO[m.nota ?? 'otro'] ?? 'Otro'}`, signo: '-' },
  }[m.tipo];
  const monto = m.tipo === 'venta' ? (m.precio_unitario ?? 0) * m.cantidad : (m.costo_unitario ?? 0) * m.cantidad;
  return (
    <Pulsa onPress={onPress} disabled={!onPress} accessibilityLabel={`${tipo.texto} de ${m.nombre}, ${numero(m.cantidad)} unidades`} className="min-h-[56px] flex-row items-center gap-m py-s">
      <View className={`h-[42px] w-[42px] items-center justify-center rounded-pildora ${tipo.fondo}`}>
        <Ionicons name={tipo.icono} size={21} color={tipo.color} />
      </View>
      <View className="flex-1">
        <Text className="font-extra text-[14.5px] text-tinta" numberOfLines={1}>
          {sinNombre ? tipo.texto : m.nombre}
        </Text>
        <Text className="text-[12.5px] text-gris" numberOfLines={1}>
          {sinNombre ? '' : `${tipo.texto} · `}
          {hora(m.fecha)}
          {m.registrado_por ? ` · @${m.registrado_por}` : ''}
        </Text>
      </View>
      <View className="items-end">
        <Text className="font-extra text-[15px]" style={{ color: tipo.color }}>
          {tipo.signo}
          {numero(m.cantidad)} u.
        </Text>
        <Text className="text-[12px] text-gris">{bs(monto)}</Text>
      </View>
    </Pulsa>
  );
}
