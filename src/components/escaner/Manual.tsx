import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { MODO_DEMO } from '../../modoDemo';
import { conControl, MENSAJE_SIN_CAMARA, validarCodigo } from '../../lib/codigos';
import { espacios } from '../../ui/tokens';
import { Text } from '../Texto';
import { BotonDegradado, Campo, Chips, Hoja } from '../ui';

type Prueba = { texto: string; valor: string };

/** Códigos de la base para probar el escáner en la demostración (como el acceso rápido del login). */
async function codigosDePrueba(db: ReturnType<typeof useSQLiteContext>): Promise<Prueba[]> {
  const filas = await db.getAllAsync<{ codigo: string; nombre: string }>("SELECT codigo, nombre FROM productos WHERE codigo IS NOT NULL AND activo = 1 ORDER BY favorito DESC, id LIMIT 2");
  const lista: Prueba[] = filas.map((f) => ({ texto: f.nombre, valor: f.codigo }));
  lista.push({ texto: 'Código nuevo', valor: conControl('779000199999') });
  return lista;
}

/** Entrada manual del código (RP-01): la alternativa real cuando no hay cámara, permiso o es la web. */
export function Manual({ onLeer, onCamara, sinPermiso }: { onLeer: (codigo: string) => void; onCamara?: () => void; sinPermiso?: boolean }) {
  const db = useSQLiteContext();
  const [codigo, setCodigo] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pruebas, setPruebas] = useState<Prueba[]>([]);

  useEffect(() => {
    if (MODO_DEMO) void codigosDePrueba(db).then(setPruebas);
  }, [db]);

  function buscar() {
    const e = validarCodigo(codigo);
    if (e) return setError(e);
    setError(null);
    onLeer(codigo);
    setCodigo('');
  }

  return (
    <Hoja relleno={espacios.xl} className="w-full max-w-hoja gap-l">
      <View className="gap-xs">
        <Text accessibilityRole="header" className="font-extra text-[19px] text-tinta">
          Escribe el código
        </Text>
        <Text className="text-[13.5px] leading-[19px] text-gris">
          {sinPermiso ? `${MENSAJE_SIN_CAMARA}. ` : ''}Son los números que están debajo de las barras. Se busca en el teléfono, sin internet.
        </Text>
      </View>
      <Campo
        etiqueta="Código de barras"
        icono="barcode"
        placeholder="Ej.: 7790001000012"
        value={codigo}
        onChangeText={(t) => {
          setCodigo(t);
          setError(null);
        }}
        error={error}
        keyboardType="default"
        autoCapitalize="characters"
        autoCorrect={false}
        returnKeyType="search"
        onSubmitEditing={buscar}
        autoFocus
      />
      <BotonDegradado texto="Buscar producto" icono="search" onPress={buscar} />
      {onCamara ? <BotonDegradado texto="Usar la cámara" icono="camera-outline" variante="contorno" onPress={onCamara} /> : null}
      {pruebas.length ? (
        <View className="gap-s">
          <Text className="font-extra text-[13px] text-gris">Probar con (modo demostración)</Text>
          <Chips<string> etiqueta="Códigos de prueba" valor="" onCambiar={(v) => onLeer(v)} opciones={pruebas.map((p) => ({ valor: p.valor, texto: p.texto }))} />
        </View>
      ) : null}
    </Hoja>
  );
}
