import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { refDoDia } from './versiculos';
import { textoRef, referenciaLegivel, listarVersoes } from './biblia';

try {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true, shouldShowBanner: true, shouldShowList: true,
      shouldPlaySound: false, shouldSetBadge: false,
    }),
  });
} catch {}

const DIAS_AGENDADOS = 30; // reagenda sempre que o app abre

function texto(versao, ref) {
  return textoRef(versao, ref) || listarVersoes().map((v) => textoRef(v.id, ref)).find(Boolean) || '';
}

function resumo(t, max = 150) {
  return t.length > max ? t.slice(0, max - 1).trimEnd() + '…' : t;
}

export async function pedirPermissao() {
  try {
    const atual = await Notifications.getPermissionsAsync();
    if (atual.granted) return true;
    return (await Notifications.requestPermissionsAsync()).granted;
  } catch {
    return false;
  }
}

// Agenda os próximos 30 dias, cada notificação já com o versículo do dia.
// horaManha: número ou null (desligado). horaNoite: só para Premium (ou null).
export async function agendarLembretes({ horaManha, horaNoite, versao }) {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (horaManha == null && horaNoite == null) return true;
    if (!(await pedirPermissao())) return false;

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('diario', {
        name: 'Versículo do dia',
        importance: Notifications.AndroidImportance.HIGH,
      });
    }

    const tipoData = Notifications.SchedulableTriggerInputTypes?.DATE ?? 'date';
    const agora = new Date();

    for (let d = 0; d < DIAS_AGENDADOS; d++) {
      const dia = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + d);
      const ref = refDoDia(dia);

      if (horaManha != null) {
        const quando = new Date(dia); quando.setHours(horaManha, 0, 0, 0);
        if (quando > agora) {
          await Notifications.scheduleNotificationAsync({
            content: {
              title: `☀️ ${referenciaLegivel(ref)}`,
              body: `${resumo(texto(versao, ref))}\nToque para postar no seu status.`,
              data: { aba: 'hoje' },
            },
            trigger: { type: tipoData, date: quando, channelId: 'diario' },
          });
        }
      }

      if (horaNoite != null) {
        const quando = new Date(dia); quando.setHours(horaNoite, 0, 0, 0);
        const refNoite = refDoDia(new Date(dia.getTime() + 183 * 86400000)); // outro versículo
        if (quando > agora) {
          await Notifications.scheduleNotificationAsync({
            content: {
              title: '🌙 Antes de dormir',
              body: `${resumo(texto(versao, refNoite))} (${referenciaLegivel(refNoite)})`,
              data: { aba: 'hoje', ref: refNoite },
            },
            trigger: { type: tipoData, date: quando, channelId: 'diario' },
          });
        }
      }
    }
    return true;
  } catch (e) {
    console.log('Lembretes não agendados:', e?.message);
    return false;
  }
}

// Quando a pessoa toca na notificação
export function aoTocarNotificacao(callback) {
  try {
    const sub = Notifications.addNotificationResponseReceivedListener((r) => {
      callback(r?.notification?.request?.content?.data || {});
    });
    return () => sub.remove();
  } catch {
    return () => {};
  }
}

