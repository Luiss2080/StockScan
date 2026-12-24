import { router } from 'expo-router';
import { View } from 'react-native';

import { Text } from '../src/components/Texto';
import { Aparece, Chips, EncabezadoApp, Hoja, Interruptor, Pantalla, Separador, TituloSeccion, useDialogos } from '../src/components/ui';
import { usePreferencias } from '../src/ui/preferencias';
import type { TamanoTexto, Tema } from '../src/ui/tema';
import { espacios } from '../src/ui/tokens';

/** Preferencias del teléfono: tema, tamaño de letra, escáner (sonido, vibración, lectura continua), avisos y animaciones. */
export default function Preferencias() {
  const p = usePreferencias();
  const { toast } = useDialogos();
  const encabezado = <EncabezadoApp titulo="Preferencias" subtitulo="Valen para este teléfono" onAtras={() => (router.canGoBack() ? router.back() : router.replace('/ajustes'))} />;

  return (
    <Pantalla encabezado={encabezado}>
      <Aparece>
        <Hoja relleno={espacios.l} className="gap-s">
          <TituloSeccion titulo="Apariencia" subtitulo="Cómo se ve la app en este teléfono" />
          <View className="gap-s py-s">
            <Text className="font-extra text-[15px] text-tinta">Tema</Text>
            <Chips<Tema>
              etiqueta="Tema de la app"
              valor={p.tema}
              onCambiar={(v) => p.cambiar('tema', v)}
              opciones={[
                { valor: 'claro', texto: 'Claro', icono: 'sunny-outline' },
                { valor: 'oscuro', texto: 'Oscuro', icono: 'moon-outline' },
                { valor: 'sistema', texto: 'Sistema', icono: 'phone-portrait-outline' },
              ]}
            />
            <Text className="text-[13px] text-gris">«Sistema» usa el mismo tema que tu teléfono.</Text>
          </View>
          <Separador />
          <View className="gap-s py-s">
            <Text className="font-extra text-[15px] text-tinta">Tamaño de la letra</Text>
            <Chips<TamanoTexto>
              etiqueta="Tamaño de la letra"
              valor={p.tamanoTexto}
              onCambiar={(v) => p.cambiar('tamanoTexto', v)}
              opciones={[
                { valor: 'normal', texto: 'Normal' },
                { valor: 'grande', texto: 'Grande' },
                { valor: 'muy_grande', texto: 'Muy grande' },
              ]}
            />
            <View className="rounded-campo bg-fondo p-m">
              <Text className="text-[15px] text-tinta">Así se ve el texto: Leche entera 1 L vence en 5 días, quedan 10 unidades.</Text>
            </View>
          </View>
        </Hoja>
      </Aparece>

      <Aparece indice={1}>
        <Hoja relleno={espacios.l} className="gap-s">
          <TituloSeccion titulo="Escáner" subtitulo="Cómo responde el teléfono al leer un código" />
          <Interruptor icono="volume-high" texto="Sonido al leer" detalle="Un pitido si lo encuentra y otro si el código es nuevo" valor={p.sonido} onCambiar={(v) => p.cambiar('sonido', v)} />
          <Separador />
          <Interruptor icono="phone-portrait" texto="Vibrar al leer" detalle="Vibración corta si lo encuentra, larga si hay un error" valor={p.vibrar} onCambiar={(v) => p.cambiar('vibrar', v)} />
          <Separador />
          <Interruptor icono="infinite" texto="Lectura continua al vender" detalle="El escáner sigue abierto para agregar el siguiente producto" valor={p.continuo} onCambiar={(v) => p.cambiar('continuo', v)} />
        </Hoja>
      </Aparece>

      <Aparece indice={2}>
        <Hoja relleno={espacios.l} className="gap-s">
          <TituloSeccion titulo="Avisos" />
          <Interruptor icono="notifications" texto="Avisar vencimientos en la campana" detalle="Lotes que vencen en 7 días y lotes vencidos" valor={p.avisarAlertas} onCambiar={(v) => p.cambiar('avisarAlertas', v)} />
          <Text className="text-[12.5px] text-gris">El recordatorio diario del teléfono se activa en Alertas.</Text>
        </Hoja>
      </Aparece>

      <Aparece indice={3}>
        <Hoja relleno={espacios.l} className="gap-s">
          <TituloSeccion titulo="Pantalla" />
          <Interruptor
            icono="sparkles"
            texto="Reducir animaciones"
            detalle="Sin movimientos al entrar, contar ni deslizar"
            valor={p.reducirMovimiento}
            onCambiar={(v) => p.cambiar('reducirMovimiento', v)}
          />
        </Hoja>
      </Aparece>

      <Aparece indice={4}>
        <Hoja relleno={espacios.l} className="gap-s">
          <TituloSeccion titulo="Bienvenida" />
          <Interruptor
            icono="images"
            texto="Mostrar la bienvenida otra vez"
            detalle="Los 3 pasos aparecen al cerrar sesión"
            valor={!p.bienvenida}
            onCambiar={(v) => {
              p.cambiar('bienvenida', !v);
              if (v) toast({ texto: 'La verás al cerrar sesión', icono: 'images' });
            }}
          />
        </Hoja>
      </Aparece>
      <Text className="px-s text-center text-[12.5px] text-gris">El tamaño elegido se suma al que tengas en los ajustes del teléfono.</Text>
    </Pantalla>
  );
}
