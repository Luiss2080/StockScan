import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Image, View } from 'react-native';

import { Text } from '../src/components/Texto';
import { Aparece, Aviso, BotonDegradado, Cargando, ContadorMonto, Dona, EncabezadoApp, FilaDato, Hoja, Leyenda, Pantalla, Pulsa, Separador, TituloSeccion, useDialogos } from '../src/components/ui';
import { nombreOrganizacion } from '../src/db/organizacion';
import { datosReporte } from '../src/db/reportes';
import { compartirTexto } from '../src/lib/archivos';
import { filasCsv } from '../src/lib/codigos';
import { fechaCorta, nombreMes, sumarMeses } from '../src/lib/fechas';
import { bs, hoyISO, numero } from '../src/lib/format';
import { NOMBRE_MOTIVO } from '../src/lib/producto';
import { useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';
import { espacios } from '../src/ui/tokens';

type Datos = Awaited<ReturnType<typeof datosReporte>>;

/** Reporte mensual de pérdidas evitadas (HU-06) con exportación CSV. RP-06: una venta anterior a la alerta no cuenta. */
export default function Reporte() {
  const db = useSQLiteContext();
  const pal = usePaleta();
  const { esTablet } = useDiseno();
  const { avisar, toast } = useDialogos();
  const [mes, setMes] = useState(hoyISO().slice(0, 7));
  const [datos, setDatos] = useState<Datos | null>(null);
  const [exportando, setExportando] = useState(false);

  const cargar = useCallback(async () => setDatos(await datosReporte(db, mes)), [db, mes]);
  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const actual = hoyISO().slice(0, 7);
  const mover = (n: number) => {
    setDatos(null);
    setMes(sumarMeses(`${mes}-01`, n).slice(0, 7));
  };

  async function exportar() {
    if (!datos) return;
    setExportando(true);
    try {
      const negocio = await nombreOrganizacion(db);
      const r = datos.reporte;
      const csv = filasCsv(
        ['Sección', 'Detalle', 'Fecha', 'Unidades', 'Monto (Bs)'],
        [
          ['Resumen', `${negocio} · ${nombreMes(`${mes}-01`)}`, '', '', ''],
          ['Resumen', 'Vendido de lotes en alerta', '', r.unidadesEnAlerta, r.vendidoEnAlerta],
          ['Resumen', 'Pérdida evitada (costo)', '', r.unidadesEnAlerta, r.perdidaEvitada],
          ['Resumen', 'Perdido por bajas (costo)', '', r.unidadesPerdidas, r.perdido],
          ['Resumen', 'Ventas antes de la alerta (no cuentan)', '', r.ventasAnteriores, ''],
          ...datos.rescatados.map((x) => ['Rescatado', x.nombre, `vence ${fechaCorta(x.vence)}`, x.unidades, x.monto]),
          ...datos.bajas.map((b) => ['Baja', `${b.nombre} (${NOMBRE_MOTIVO[b.motivo] ?? b.motivo})`, fechaCorta(b.fecha.slice(0, 10)), b.cantidad, b.cantidad * b.costo]),
        ],
      );
      await compartirTexto(`stockscan-perdidas-${mes}.csv`, csv, 'text/csv');
      toast({ texto: 'Reporte exportado en CSV', icono: 'document-text' });
    } catch (e) {
      void avisar({ titulo: 'No se pudo exportar', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
    } finally {
      setExportando(false);
    }
  }

  const r = datos?.reporte;
  const nombre = nombreMes(`${mes}-01`);
  const titulo = nombre.charAt(0).toUpperCase() + nombre.slice(1);
  const neto = r ? r.perdidaEvitada - r.perdido : 0;
  const encabezado = <EncabezadoApp titulo="Pérdidas evitadas" subtitulo="Lo que la app te hizo ahorrar" onAtras={() => (router.canGoBack() ? router.back() : router.replace('/'))} />;
  const flecha = (n: number, deshabilitada: boolean) => (
    <Pulsa onPress={() => mover(n)} disabled={deshabilitada} accessibilityLabel={n < 0 ? 'Mes anterior' : 'Mes siguiente'} className={`h-[44px] w-[44px] items-center justify-center rounded-pildora bg-marca-suave ${deshabilitada ? 'opacity-40' : ''}`}>
      <Ionicons name={n < 0 ? 'chevron-back' : 'chevron-forward'} size={20} color={pal.acento} />
    </Pulsa>
  );

  return (
    <Pantalla encabezado={encabezado} pie={r ? <BotonDegradado texto="Exportar CSV" icono="download-outline" onPress={() => void exportar()} cargando={exportando} /> : undefined}>
      <Aparece>
        <Hoja relleno={espacios.xl} curva className="gap-l">
          <View className="flex-row items-center gap-m">
            {flecha(-1, false)}
            <Text className="flex-1 text-center font-extra text-[17px] text-tinta">{titulo}</Text>
            {flecha(1, mes >= actual)}
          </View>
          {r ? (
            <View className="flex-row items-center gap-l">
              <Image source={imagenes.ilustraciones.reporte} style={{ width: 84, height: 84 }} resizeMode="contain" accessibilityIgnoresInvertColors />
              <View className="flex-1 gap-xs">
                <Text className="text-[13px] text-gris">Pérdida evitada (al costo)</Text>
                <ContadorMonto valor={r.perdidaEvitada} formato={bs} className="font-extra text-[28px] text-exito dark:text-exito-claro" />
                <Text className="text-[13px] text-gris">Vendiste {bs(r.vendidoEnAlerta)} de lotes que ya estaban en alerta</Text>
              </View>
            </View>
          ) : null}
        </Hoja>
      </Aparece>
      {!datos || !r ? (
        <Cargando filas={3} />
      ) : r.unidadesEnAlerta === 0 && r.unidadesPerdidas === 0 ? (
        <Aviso titulo="Sin datos este mes" mensaje="Cuando vendas lotes en alerta o des de baja mercadería, aquí verás cuánto ahorraste y cuánto perdiste." imagen={imagenes.vacios.reporte} />
      ) : (
        <>
          <View className={esTablet ? 'flex-row items-start gap-l' : 'gap-l'}>
            <Aparece indice={1} className={esTablet ? 'flex-1' : undefined}>
              <Hoja relleno={espacios.l} className="items-center gap-m">
                <TituloSeccion titulo="Evitado frente a perdido" />
                <Dona
                  porciones={[
                    { clave: 'evitado', texto: 'Evitado', valor: r.perdidaEvitada, color: pal.exito },
                    { clave: 'perdido', texto: 'Perdido', valor: r.perdido, color: pal.peligro },
                  ]}
                  centro={bs(neto)}
                  subtitulo="balance"
                />
                <View className="flex-row gap-l">
                  <Leyenda color={pal.exito} texto={`Evitado ${bs(r.perdidaEvitada)}`} />
                  <Leyenda color={pal.peligro} texto={`Perdido ${bs(r.perdido)}`} />
                </View>
              </Hoja>
            </Aparece>
            <Aparece indice={2} className={esTablet ? 'flex-1' : undefined}>
              <Hoja relleno={espacios.l}>
                <TituloSeccion titulo="Resumen del mes" />
                <FilaDato etiqueta="Ventas del mes" valor={bs(datos.totalVentas)} />
                <FilaDato etiqueta="Unidades vendidas en alerta" valor={numero(r.unidadesEnAlerta)} />
                <FilaDato etiqueta="Unidades dadas de baja" valor={numero(r.unidadesPerdidas)} />
                {Object.entries(r.porMotivo).map(([m, v]) => (
                  <FilaDato key={m} etiqueta={`Baja: ${NOMBRE_MOTIVO[m] ?? m}`} valor={bs(v)} color={pal.peligro} />
                ))}
                <FilaDato etiqueta="Ventas antes de la alerta (no cuentan)" valor={numero(r.ventasAnteriores)} separador={false} />
              </Hoja>
            </Aparece>
          </View>
          {datos.rescatados.length ? (
            <Aparece indice={3}>
              <Hoja relleno={espacios.l}>
                <TituloSeccion titulo="Lotes rescatados" subtitulo={`Vendidos dentro de los ${datos.diasAlerta} días de alerta`} />
                {datos.rescatados.map((x, i) => (
                  <View key={`${x.nombre}-${x.vence}`}>
                    {i > 0 ? <Separador /> : null}
                    <FilaDato etiqueta={`${x.nombre} · vence ${fechaCorta(x.vence)}`} valor={`${numero(x.unidades)} u. · ${bs(x.monto)}`} separador={false} />
                  </View>
                ))}
              </Hoja>
            </Aparece>
          ) : null}
        </>
      )}
    </Pantalla>
  );
}
