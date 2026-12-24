import { CameraView } from 'expo-camera';
import { useEffect, useState } from 'react';
import { Animated, Easing, View } from 'react-native';

import { TIPOS_CODIGO } from '../../lib/codigos';
import { useReducirMovimiento } from '../ui';

type Props = { activo: boolean; linterna: boolean; onLeer: (texto: string) => void; lado: number };

// Marco apaisado: los códigos de barras son más anchos que altos.

/** Cámara a pantalla completa con el marco del escáner y la línea de lectura que sube y baja (HU-01). */
export function Visor({ activo, linterna, onLeer, lado }: Props) {
  const reducir = useReducirMovimiento();
  const [linea] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reducir || !activo) return;
    const vuelta = Animated.loop(
      Animated.sequence([
        Animated.timing(linea, { toValue: 1, duration: 1400, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(linea, { toValue: 0, duration: 1400, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ]),
    );
    vuelta.start();
    return () => vuelta.stop();
  }, [activo, linea, reducir]);

  const esquina = 'absolute h-[42px] w-[42px] border-marca-claro';
  return (
    <View className="absolute inset-0 bg-black">
      <CameraView
        style={{ flex: 1 }}
        facing="back"
        enableTorch={linterna}
        barcodeScannerSettings={{ barcodeTypes: [...TIPOS_CODIGO] }}
        onBarcodeScanned={activo ? (r) => onLeer(r.data) : undefined}
      />
      <View className="absolute inset-0 items-center justify-center" pointerEvents="none">
        <View style={{ width: lado, height: Math.round(lado * 0.62) }}>
          <View className={`${esquina} left-0 top-0 rounded-tl-[22px] border-l-[5px] border-t-[5px]`} />
          <View className={`${esquina} right-0 top-0 rounded-tr-[22px] border-r-[5px] border-t-[5px]`} />
          <View className={`${esquina} bottom-0 left-0 rounded-bl-[22px] border-b-[5px] border-l-[5px]`} />
          <View className={`${esquina} bottom-0 right-0 rounded-br-[22px] border-b-[5px] border-r-[5px]`} />
          {activo ? (
            <Animated.View
              className="absolute left-[14px] right-[14px] h-[3px] rounded-pildora bg-marca-claro"
              style={{ top: reducir ? Math.round(lado * 0.31) : 0, opacity: 0.9, transform: reducir ? [] : [{ translateY: linea.interpolate({ inputRange: [0, 1], outputRange: [14, Math.round(lado * 0.62) - 17] }) }] }}
            />
          ) : null}
        </View>
      </View>
    </View>
  );
}
