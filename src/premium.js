// Pagamentos dentro do app via RevenueCat (que usa o Google Play Billing por trás).
// No Expo Go, ou sem chave configurada, roda em MODO SIMULADO para você testar as telas.
import { Platform, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NO_EXPO_GO } from './ambiente';
import { REVENUECAT_ANDROID_KEY, ENTITLEMENT_PREMIUM, PRECOS_RESERVA } from './config';

let Purchases = null;
const chaveOk = !REVENUECAT_ANDROID_KEY.includes('COLOQUE');
if (!NO_EXPO_GO && chaveOk) {
  try { Purchases = require('react-native-purchases').default; } catch { Purchases = null; }
}

export const MODO_SIMULADO = !Purchases;

function ativo(customerInfo) {
  return !!customerInfo?.entitlements?.active?.[ENTITLEMENT_PREMIUM];
}

export async function iniciarPagamentos(aoMudar) {
  if (MODO_SIMULADO) {
    aoMudar((await AsyncStorage.getItem('premiumSimulado')) === '1');
    return;
  }
  try {
    Purchases.configure({ apiKey: Platform.OS === 'android' ? REVENUECAT_ANDROID_KEY : REVENUECAT_ANDROID_KEY });
    Purchases.addCustomerInfoUpdateListener((info) => aoMudar(ativo(info)));
    aoMudar(ativo(await Purchases.getCustomerInfo()));
  } catch (e) {
    console.log('RevenueCat:', e?.message);
  }
}

// Lista de planos para a tela de assinatura
export async function buscarPlanos() {
  const reserva = [
    { id: 'anual', titulo: 'Anual', preco: PRECOS_RESERVA.anual, detalhe: 'equivale a R$ 4,16/mês', destaque: true },
    { id: 'mensal', titulo: 'Mensal', preco: PRECOS_RESERVA.mensal, detalhe: 'cancele quando quiser' },
    { id: 'vitalicio', titulo: 'Vitalício', preco: PRECOS_RESERVA.vitalicio, detalhe: 'pague uma vez, use para sempre' },
  ];
  if (MODO_SIMULADO) return reserva;
  try {
    const ofertas = await Purchases.getOfferings();
    const pacotes = ofertas.current?.availablePackages || [];
    const mapa = { ANNUAL: 'anual', MONTHLY: 'mensal', LIFETIME: 'vitalicio' };
    const planos = reserva.map((r) => {
      const p = pacotes.find((x) => mapa[x.packageType] === r.id);
      return p ? { ...r, preco: p.product.priceString, pacote: p } : null;
    }).filter(Boolean);
    return planos.length ? planos : reserva;
  } catch {
    return reserva;
  }
}

// Retorna true se a compra deu certo
export async function comprar(plano) {
  if (MODO_SIMULADO) {
    return new Promise((ok) => {
      Alert.alert('Compra simulada', `Modo de teste: ativar o Premium (${plano.titulo})?\n\nNo app publicado, aqui abre o pagamento do Google Play.`, [
        { text: 'Cancelar', style: 'cancel', onPress: () => ok(false) },
        { text: 'Ativar', onPress: async () => { await AsyncStorage.setItem('premiumSimulado', '1'); ok(true); } },
      ]);
    });
  }
  if (!plano.pacote) {
    Alert.alert('Indisponível', 'Os planos ainda não foram configurados no Google Play/RevenueCat.');
    return false;
  }
  try {
    const { customerInfo } = await Purchases.purchasePackage(plano.pacote);
    return ativo(customerInfo);
  } catch (e) {
    if (!e?.userCancelled) Alert.alert('Não foi possível concluir', e?.message || 'Tente novamente.');
    return false;
  }
}

export async function restaurar() {
  if (MODO_SIMULADO) return (await AsyncStorage.getItem('premiumSimulado')) === '1';
  try {
    return ativo(await Purchases.restorePurchases());
  } catch {
    return false;
  }
}

// Só para testes: desliga o premium simulado
export async function desativarSimulado() {
  await AsyncStorage.removeItem('premiumSimulado');
}

// ID do usuário no RevenueCat (o servidor do assistente usa para conferir o Premium)
export async function idRevenueCat() {
  if (MODO_SIMULADO) return null;
  try { return await Purchases.getAppUserID(); } catch { return null; }
}
