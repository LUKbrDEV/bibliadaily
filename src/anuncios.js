// Anúncios AdMob. Não aparecem para quem é Premium e não rodam no Expo Go.
import React from 'react';
import { View } from 'react-native';
import { NO_EXPO_GO } from './ambiente';
import { ADMOB, ADMOB_PRODUCAO } from './config';

let Ads = null;
if (!NO_EXPO_GO) {
  try { Ads = require('react-native-google-mobile-ads'); } catch { Ads = null; }
}

export const ANUNCIOS_DISPONIVEIS = !!Ads;

function id(tipo) {
  if (ADMOB_PRODUCAO) return ADMOB[tipo];
  const t = Ads.TestIds;
  return { banner: t.ADAPTIVE_BANNER || t.BANNER, intersticial: t.INTERSTITIAL, recompensado: t.REWARDED }[tipo];
}

let intersticial = null;
let intersticialPronto = false;
let ultimoIntersticial = 0;
let contadorAcoes = 0;

export async function iniciarAnuncios() {
  if (!Ads) return;
  try {
    // Pede consentimento (LGPD/GDPR) quando necessário, depois inicia
    if (Ads.AdsConsent?.gatherConsent) await Ads.AdsConsent.gatherConsent().catch(() => {});
    await Ads.default().initialize();
    carregarIntersticial();
  } catch (e) {
    console.log('AdMob:', e?.message);
  }
}

function carregarIntersticial() {
  if (!Ads) return;
  intersticial = Ads.InterstitialAd.createForAdRequest(id('intersticial'));
  intersticialPronto = false;
  intersticial.addAdEventListener(Ads.AdEventType.LOADED, () => { intersticialPronto = true; });
  intersticial.addAdEventListener(Ads.AdEventType.CLOSED, () => carregarIntersticial());
  intersticial.addAdEventListener(Ads.AdEventType.ERROR, () => { intersticialPronto = false; });
  intersticial.load();
}

// Chamado depois de ações (postar card, terminar capítulo). Mostra no máximo a cada 3 ações e 3 minutos.
export function talvezMostrarIntersticial(premium) {
  if (!Ads || premium) return;
  contadorAcoes++;
  const agora = Date.now();
  if (contadorAcoes % 3 !== 0 || agora - ultimoIntersticial < 180000 || !intersticialPronto) return;
  ultimoIntersticial = agora;
  try { intersticial.show().catch(() => {}); } catch {}
}

// Anúncio com recompensa. Resolve true se a pessoa assistiu até o fim.
export function mostrarRecompensado() {
  return new Promise((resolver) => {
    if (!Ads) return resolver(false);
    let ganhou = false;
    const ad = Ads.RewardedAd.createForAdRequest(id('recompensado'));
    const subs = [
      ad.addAdEventListener(Ads.RewardedAdEventType.LOADED, () => ad.show().catch(() => fim())),
      ad.addAdEventListener(Ads.RewardedAdEventType.EARNED_REWARD, () => { ganhou = true; }),
      ad.addAdEventListener(Ads.AdEventType.CLOSED, () => fim()),
      ad.addAdEventListener(Ads.AdEventType.ERROR, () => fim()),
    ];
    function fim() {
      subs.forEach((s) => { try { s(); } catch {} });
      resolver(ganhou);
    }
    ad.load();
  });
}

export function Banner({ premium }) {
  if (!Ads || premium) return null;
  const { BannerAd, BannerAdSize } = Ads;
  return (
    <View style={{ alignItems: 'center' }}>
      <BannerAd unitId={id('banner')} size={BannerAdSize.LARGE_ANCHORED_ADAPTIVE_BANNER || BannerAdSize.ANCHORED_ADAPTIVE_BANNER} />
    </View>
  );
}
