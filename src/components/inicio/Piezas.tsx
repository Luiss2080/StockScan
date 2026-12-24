/** Piezas del Inicio: accesos rápidos y el panel del negocio con contadores animados. */
import type { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { ScrollView, View } from 'react-native';

import type { ResumenInicio } from '../../db/reportes';
import { bs, numero } from '../../lib/format';
import { usePaleta } from '../../ui/paleta';
import { espacios } from '../../ui/tokens';
import { Text } from '../Texto';
import { AccesoRapido, BotonDegradado, ContadorMonto, Hoja, Pulsa } from '../ui';

type Acceso = { icono: keyof typeof Ionicons.glyphMap; titulo: string; detalle: string; ruta: Href; soloDueno?: boolean };

const ACCESOS: Acceso[] = [
  { icono: 'cart', titulo: 'Vender', detalle: 'varios productos', ruta: '/vender' },
  { icono: 'alarm', titulo: 'Alertas', detalle: 'por vencer', ruta: '/alertas-dias-restantes' },
  { icono: 'layers', titulo: 'Lotes', detalle: 'y entradas', ruta: '/lotes-fecha-vencimiento' },
  { icono: 'hourglass', titulo: 'Sin rotación', detalle: 'plata quieta', ruta: '/lista-sin-rotacion' },
  { icono: 'pricetag', titulo: 'Ofertas', detalle: 'sugeridas', ruta: '/sugerencia-oferta' },
  { icono: 'stats-chart', titulo: 'Reporte', detalle: 'pérdidas evitadas', ruta: '/reporte-perdidas-evitadas', soloDueno: true },
  { icono: 'cash', titulo: 'Caja', detalle: 'cierre diario', ruta: '/cierre-diario' },
];

export function AccesosInicio({ dueno, esTablet }: { dueno: boolean; esTablet: boolean }) {
  const lista = ACCESOS.filter((a) => dueno || !a.soloDueno);
  if (esTablet) {
    return (
      <View className="flex-row flex-wrap gap-m">
        {lista.map((a) => (
          <View key={a.titulo} className="min-w-[110px] flex-1">
            <AccesoRapido icono={a.icono} titulo={a.titulo} detalle={a.detalle} onPress={() => router.push(a.ruta)} />
          </View>
        ))}
      </View>
    );
  }
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-l" contentContainerClassName="gap-m px-l py-xs">
      {lista.map((a) => (
        <View key={a.titulo} className="w-[118px]">
          <AccesoRapido icono={a.icono} titulo={a.titulo} detalle={a.detalle} onPress={() => router.push(a.ruta)} />
        </View>
      ))}
    </ScrollView>
  );
}

function Dato({ valor, texto, color, ruta, dinero }: { valor: number; texto: string; color?: string; ruta: Href; dinero?: boolean }) {
  return (
    <Pulsa onPress={() => router.push(ruta)} accessibilityLabel={`${dinero ? bs(valor) : numero(valor)} ${texto}`} className="min-w-[70px] flex-1 items-center rounded-boton bg-fondo px-xs py-m">
      <ContadorMonto valor={valor} formato={(n) => (dinero ? bs(n).replace('Bs ', '') : numero(n))} className="font-extra text-[20px] text-tinta" style={color ? { color } : undefined} />
      <Text className="text-center text-[12px] text-gris" numberOfLines={1}>
        {texto}
      </Text>
    </Pulsa>
  );
}

/** Hoja curva del negocio: valor del inventario, lotes en alerta, vencidos, por agotarse y ventas de hoy. */
export function PanelNegocio({ negocio, r }: { negocio: string; r: ResumenInicio }) {
  const pal = usePaleta();
  return (
    <Hoja relleno={espacios.xl} curva className="gap-l">
      <View className="gap-xs">
        <Text className="text-[12.5px] font-negrita uppercase tracking-[0.5px] text-acento">{negocio}</Text>
        <Text className="text-[13px] text-gris">Valor del inventario al costo</Text>
        <ContadorMonto valor={r.valor} formato={bs} className="font-extra text-[30px] leading-[36px] text-tinta" />
        <Text className="text-[13px] text-gris">
          {numero(r.productos)} productos · {numero(r.unidades)} unidades · hoy {numero(r.ventasHoy)} {r.ventasHoy === 1 ? 'venta' : 'ventas'} por {bs(r.totalHoy)}
        </Text>
      </View>
      <View className="flex-row gap-s">
        <Dato valor={r.alerta} texto="por vencer" color={r.alerta ? pal.alerta : undefined} ruta="/alertas-dias-restantes" />
        <Dato valor={r.vencidos} texto="vencidos" color={r.vencidos ? pal.peligro : undefined} ruta="/alertas-dias-restantes?tramo=vencido" />
        <Dato valor={r.agotarse} texto="por agotarse" color={r.agotarse ? pal.aviso : undefined} ruta="/productos?filtro=agotarse" />
      </View>
      <View className="flex-row gap-s">
        <BotonDegradado texto="Escanear" icono="barcode-outline" onPress={() => router.push('/escaneo-codigo-barras')} className="flex-1" />
        <BotonDegradado texto="Vender" icono="cart-outline" variante="contorno" onPress={() => router.push('/vender')} className="flex-1" />
      </View>
    </Hoja>
  );
}
