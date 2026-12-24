/** Aviso local diario de vencimientos (HU-03): solo en el teléfono, sin servidor. */
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

const ID = 'stockscan-vencimientos';
export const HORA_AVISO = 8;

export const avisoDisponible = Platform.OS !== 'web';

/** Pide permiso y programa (o reprograma) el recordatorio diario con el texto actual. Devuelve false si no hay permiso. */
export async function programarAvisoDiario(porVencer: number, vencidos: number): Promise<boolean> {
  if (!avisoDisponible) return false;
  const permiso = await Notifications.requestPermissionsAsync();
  if (!permiso.granted) return false;
  // eslint-disable-next-line import/namespace -- falso positivo: AndroidImportance se reexporta con export *
  if (Platform.OS === 'android') await Notifications.setNotificationChannelAsync('vencimientos', { name: 'Vencimientos', importance: Notifications.AndroidImportance.DEFAULT });
  await Notifications.cancelScheduledNotificationAsync(ID);
  const partes = [porVencer ? `${porVencer} ${porVencer === 1 ? 'lote vence' : 'lotes vencen'} en 7 días` : null, vencidos ? `${vencidos} ${vencidos === 1 ? 'lote vencido' : 'lotes vencidos'} por dar de baja` : null].filter(Boolean);
  await Notifications.scheduleNotificationAsync({
    identifier: ID,
    content: { title: 'Revisa tus vencimientos', body: partes.length ? `${partes.join(' y ')}.` : 'Abre Alertas para ver qué vence pronto.' },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: HORA_AVISO, minute: 0, channelId: 'vencimientos' },
  });
  return true;
}

export async function cancelarAvisoDiario(): Promise<void> {
  if (avisoDisponible) await Notifications.cancelScheduledNotificationAsync(ID);
}
