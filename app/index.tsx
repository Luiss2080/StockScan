import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Pressable, RefreshControl, View } from 'react-native';

import { useSesion } from '../src/auth';
import { AccesosInicio, PanelNegocio } from '../src/components/inicio/Piezas';
import { FilaLote } from '../src/components/lotes/FilaLote';
import { FilaMovimiento } from '../src/components/producto/FilaMovimiento';
import { Text } from '../src/components/Texto';
import { useAvisos } from '../src/components/useAvisos';
import { Aparece, Avatar, Aviso, BotonRedondo, Cargando, EncabezadoApp, Hoja, Pantalla, Separador, TituloSeccion } from '../src/components/ui';
import { listarLotes, type LoteConProducto } from '../src/db/lotes';
import { nombreOrganizacion } from '../src/db/organizacion';
import { listarMovimientos, resumenInicio, type Movimiento, type ResumenInicio } from '../src/db/reportes';
import { saludo } from '../src/lib/fechas';
import { useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';
import { espacios } from '../src/ui/tokens';

type Datos = { negocio: string; resumen: ResumenInicio; vencen: LoteConProducto[]; ultimos: Movimiento[] };

/** Inicio: valor del inventario, alertas, accesos rápidos, lotes que vencen pronto y la actividad reciente. */
export default function Inicio() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const { usuario, puede, nombreRol } = useSesion();
  const { esTablet } = useDiseno();
  const { sinLeer, cargar: cargarAvisos } = useAvisos();
  const [datos, setDatos] = useState<Datos | null>(null);
  const [error, setError] = useState(false);
  const [refrescando, setRefrescando] = useState(false);
  const dueno = puede('reporte');

  const cargar = useCallback(async () => {
    setError(false);
    try {
      const [negocio, resumen, vencen, ultimos] = await Promise.all([nombreOrganizacion(db), resumenInicio(db), listarLotes(db, 'alerta'), listarMovimientos(db, { limite: 5 }), cargarAvisos()]);
      setDatos({ negocio, resumen, vencen: vencen.slice(0, 4), ultimos });
    } catch (e) {
      console.error(e);
      setError(true);
    }
  }, [db, cargarAvisos]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  if (!usuario) return null;

  const encabezado = (
    <EncabezadoApp
      titulo={usuario.nombre.split(' ')[0]}
      subtitulo={`${saludo()} · ${nombreRol}${usuario.turno ? ` · ${usuario.turno}` : ''}`}
      solape={36}
      altoMinimo={150}
      izquierda={
        <Pressable onPress={() => router.push('/ajustes')} accessibilityRole="button" accessibilityLabel={`Perfil de ${usuario.nombre}`} className="rounded-pildora border-[2.5px] border-white/85">
          <Avatar nombre={usuario.nombre} clave={usuario.avatar} tamano={56} />
        </Pressable>
      }
      acciones={
        <>
          <BotonRedondo icono="notifications-outline" etiqueta="Notificaciones" contador={sinLeer} onPress={() => router.push('/avisos')} />
          <BotonRedondo icono="help-circle-outline" etiqueta="Ayuda" onPress={() => router.push('/ayuda')} />
        </>
      }
    />
  );

  const refresco = (
    <RefreshControl
      refreshing={refrescando}
      onRefresh={async () => {
        setRefrescando(true);
        await cargar();
        setRefrescando(false);
      }}
      tintColor={pal.acento}
    />
  );

  return (
    <Pantalla encabezado={encabezado} solape={36} barra="inicio" refreshControl={refresco}>
      {error ? (
        <Aviso titulo="No se pudo cargar" mensaje="No se pudo leer el inventario. Intenta de nuevo." icono="alert-circle-outline" accion="Reintentar" iconoAccion="refresh" onAccion={() => void cargar()} />
      ) : !datos ? (
        <Cargando filas={3} />
      ) : datos.resumen.productos === 0 ? (
        <Aparece>
          <Aviso
            titulo={`${datos.negocio} todavía no tiene productos`}
            mensaje="Escanea el código de barras de tu primer producto o cárgalo a mano. Después registra la entrada con su fecha de vencimiento."
            imagen={imagenes.vacios.productos}
            accion="Escanear el primero"
            iconoAccion="barcode-outline"
            onAccion={() => router.push('/escaneo-codigo-barras')}
          />
        </Aparece>
      ) : (
        <>
          <Aparece>
            <PanelNegocio negocio={datos.negocio} r={datos.resumen} />
          </Aparece>
          <Aparece indice={1}>
            <AccesosInicio dueno={dueno} esTablet={esTablet} />
          </Aparece>
          <View className={esTablet ? 'flex-row items-start gap-l' : 'gap-l'}>
            <Aparece indice={2} className={esTablet ? 'flex-1' : undefined}>
              <Hoja relleno={espacios.l}>
                <TituloSeccion titulo="Vencen pronto" subtitulo={`Lotes con ${datos.resumen.diasAlerta} días o menos`} accion="Ver alertas" onAccion={() => router.push('/alertas-dias-restantes')} />
                {datos.vencen.length === 0 ? (
                  <Text className="py-m text-[13.5px] text-gris">Ningún lote con existencias vence en los próximos {datos.resumen.diasAlerta} días.</Text>
                ) : (
                  datos.vencen.map((l, i) => (
                    <View key={l.id}>
                      {i > 0 ? <Separador /> : null}
                      <FilaLote lote={l} conNombre diasAlerta={datos.resumen.diasAlerta} onPress={() => router.push(`/sugerencia-oferta?lote=${l.id}`)} />
                    </View>
                  ))
                )}
              </Hoja>
            </Aparece>
            <Aparece indice={3} className={esTablet ? 'flex-1' : undefined}>
              <Hoja relleno={espacios.l}>
                <TituloSeccion titulo="Actividad reciente" subtitulo="Entradas, ventas y bajas" accion="Ver todo" onAccion={() => router.push('/historial')} />
                {datos.ultimos.length === 0 ? (
                  <Text className="py-m text-[13.5px] text-gris">Todavía no hay movimientos.</Text>
                ) : (
                  datos.ultimos.map((m, i) => (
                    <View key={m.id}>
                      {i > 0 ? <Separador /> : null}
                      <FilaMovimiento movimiento={m} onPress={() => router.push(`/detalle/${m.producto_id}`)} />
                    </View>
                  ))
                )}
              </Hoja>
            </Aparece>
          </View>
        </>
      )}
    </Pantalla>
  );
}
