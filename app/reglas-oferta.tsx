import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { View } from 'react-native';

import { Text } from '../src/components/Texto';
import { Aparece, BotonDegradado, BotonRedondo, Campo, Chips, EncabezadoApp, Hoja, HojaApp, OpcionHoja, Pantalla, Separador, TituloSeccion, useDialogos } from '../src/components/ui';
import { borrarRegla, DIAS_ALERTA_OPCIONES, guardarDiasAlerta, guardarRegla, leerDiasAlerta, listarReglas, type Regla } from '../src/db/reglas';
import { validarRegla } from '../src/lib/inventario';
import { espacios } from '../src/ui/tokens';

type Form = { id?: number; dias: string; descuento: string };

/** Editor de reglas de oferta (HU-05) y de la ventana de alerta (HU-03). Solo el dueño. */
export default function Reglas() {
  const db = useSQLiteContext();
  const { confirmar, toast } = useDialogos();
  const [reglas, setReglas] = useState<Regla[]>([]);
  const [diasAlerta, setDiasAlerta] = useState(30);
  const [form, setForm] = useState<Form | null>(null);
  const [errores, setErrores] = useState<{ dias?: string; descuento?: string }>({});

  const cargar = useCallback(async () => {
    const [r, d] = await Promise.all([listarReglas(db), leerDiasAlerta(db)]);
    setReglas(r);
    setDiasAlerta(d);
  }, [db]);
  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  async function cambiarDias(d: number) {
    await guardarDiasAlerta(db, d);
    setDiasAlerta(d);
    toast({ texto: `Alertas desde ${d} días antes`, icono: 'alarm' });
  }

  async function guardar() {
    if (!form) return;
    const e = validarRegla(form, reglas.filter((r) => r.id !== form.id));
    setErrores(e);
    if (Object.keys(e).length) return;
    await guardarRegla(db, { dias: Number(form.dias), descuento: Number(form.descuento.replace(',', '.')) }, form.id);
    setForm(null);
    toast({ texto: 'Guardado correctamente.', icono: 'checkmark-circle' });
    await cargar();
  }

  async function borrar(r: Regla) {
    const ok = await confirmar({ titulo: `¿Borrar la regla de ${r.dias} días?`, mensaje: 'Las ofertas ya aplicadas no cambian.', icono: 'trash-outline', textoAceptar: 'Borrar', peligro: true });
    if (!ok) return;
    await borrarRegla(db, r.id);
    setForm(null);
    await cargar();
  }

  const encabezado = (
    <EncabezadoApp
      titulo="Alertas y ofertas"
      subtitulo="Cuándo avisar y cuánto descontar"
      onAtras={() => (router.canGoBack() ? router.back() : router.replace('/ajustes'))}
      acciones={<BotonRedondo icono="add" etiqueta="Nueva regla" onPress={() => (setErrores({}), setForm({ dias: '', descuento: '' }))} />}
    />
  );

  return (
    <Pantalla encabezado={encabezado}>
      <Aparece>
        <Hoja relleno={espacios.xl} className="gap-m">
          <TituloSeccion titulo="Ventana de alerta" subtitulo="Desde cuántos días antes del vencimiento aparece un lote en Alertas" />
          <Chips<number> etiqueta="Días de alerta" valor={diasAlerta} onCambiar={(d) => void cambiarDias(d)} opciones={DIAS_ALERTA_OPCIONES.map((d) => ({ valor: d, texto: `${d} días` }))} />
          <Text className="text-[12.5px] text-gris">Los tramos de 7 y 15 días se mantienen; el último llega hasta la ventana elegida.</Text>
        </Hoja>
      </Aparece>
      <Aparece indice={1}>
        <Hoja relleno={espacios.m}>
          <View className="px-s pt-s">
            <TituloSeccion titulo="Reglas de descuento" subtitulo="Se usa la de menos días que cubra al lote" />
          </View>
          {reglas.length === 0 ? <Text className="p-m text-[13.5px] text-gris">Sin reglas: no se sugiere ningún descuento.</Text> : null}
          {reglas.map((r, i) => (
            <View key={r.id}>
              {i > 0 ? <Separador /> : null}
              <OpcionHoja icono="pricetag" texto={`${r.descuento} % de descuento`} detalle={`Cuando quedan ${r.dias} días o menos`} onPress={() => (setErrores({}), setForm({ id: r.id, dias: String(r.dias), descuento: String(r.descuento) }))} />
            </View>
          ))}
        </Hoja>
      </Aparece>

      <HojaApp visible={!!form} titulo={form?.id ? 'Editar regla' : 'Nueva regla'} subtitulo="Descuento según los días que quedan" onCerrar={() => setForm(null)}>
        {form ? (
          <View className="gap-l pt-m">
            <Campo etiqueta="Días restantes o menos" icono="calendar" keyboardType="number-pad" placeholder="Ej.: 10" value={form.dias} onChangeText={(t) => setForm({ ...form, dias: t })} error={errores.dias} />
            <Campo etiqueta="Descuento (%)" icono="pricetag" keyboardType="decimal-pad" placeholder="Ej.: 25" value={form.descuento} onChangeText={(t) => setForm({ ...form, descuento: t })} error={errores.descuento} sufijo="%" />
            <BotonDegradado texto="Guardar regla" icono="checkmark" onPress={() => void guardar()} />
            {form.id ? <BotonDegradado texto="Borrar regla" icono="trash-outline" variante="peligro" onPress={() => void borrar(reglas.find((r) => r.id === form.id)!)} /> : null}
          </View>
        ) : null}
      </HojaApp>
    </Pantalla>
  );
}
