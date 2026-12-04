import React, { forwardRef } from 'react';
import { View, Text, StyleSheet, ImageBackground, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { NOME_APP } from '../config';
export { NOME_APP };

const FONTES = {
  serif: Platform.select({ android: 'serif', ios: 'Georgia', default: 'serif' }),
  sans: Platform.select({ android: 'sans-serif', ios: 'System', default: 'sans-serif' }),
};

function tamanhoFonte(texto, largura) {
  const n = texto.length;
  const fator = n < 90 ? 0.085 : n < 160 ? 0.07 : n < 260 ? 0.058 : n < 380 ? 0.048 : 0.04;
  return Math.round(largura * fator);
}

// Card no formato do status (9:16). O ref vai na View de fora, que é capturada como imagem.
const CardVersiculo = forwardRef(function CardVersiculo(
  { texto, referencia, sigla, modelo, foto, largura, marcaDagua = true, fonte },
  ref
) {
  const altura = Math.round((largura * 16) / 9);
  // fonte escolhida pela pessoa (Google Fonts) ou, no "Padrão", a fonte do próprio modelo
  const personalizada = fonte?.familia || null;
  const fs = Math.round(tamanhoFonte(texto || '', largura) * (fonte?.escala || 1));
  const corTexto = modelo.texto;
  const familia = personalizada || FONTES[modelo.fonte] || FONTES.serif;
  // em fontes personalizadas o peso já vem na própria fonte (fontWeight no Android troca a fonte)
  const peso = personalizada ? undefined : '700';

  const conteudo = (
    <View style={[styles.miolo, { padding: largura * 0.1 }]}>
      <Text style={[styles.aspas, { color: corTexto, fontSize: largura * 0.18, fontFamily: FONTES.serif }]}>“</Text>
      <Text style={{ color: corTexto, fontSize: fs, lineHeight: fs * 1.38, fontFamily: familia, textAlign: 'center' }}>
        {texto}
      </Text>
      <View style={[styles.linha, { backgroundColor: corTexto, marginVertical: largura * 0.05 }]} />
      <Text style={{ color: corTexto, fontSize: largura * 0.05 * (fonte?.escala || 1), fontFamily: familia, fontWeight: peso, textAlign: 'center' }}>
        {referencia}
      </Text>
      {!!sigla && (
        <Text style={{ color: corTexto, opacity: 0.7, fontSize: largura * 0.032, marginTop: 4, letterSpacing: 2 }}>
          {sigla}
        </Text>
      )}
    </View>
  );

  const marca = !marcaDagua ? null : (
    <Text style={[styles.marca, { color: corTexto, fontSize: largura * 0.028, bottom: largura * 0.05 }]}>
      ✝ {NOME_APP}
    </Text>
  );

  return (
    <View ref={ref} collapsable={false} style={{ width: largura, height: altura, borderRadius: 18, overflow: 'hidden' }}>
      {modelo.foto && foto ? (
        <ImageBackground source={{ uri: foto }} style={styles.cheio} resizeMode="cover">
          <View style={[styles.cheio, { backgroundColor: 'rgba(0,0,0,0.45)' }]}>
            {conteudo}
            {marca}
          </View>
        </ImageBackground>
      ) : (
        <LinearGradient colors={modelo.cores} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.cheio}>
          {conteudo}
          {marca}
        </LinearGradient>
      )}
    </View>
  );
});

export default CardVersiculo;

const styles = StyleSheet.create({
  cheio: { flex: 1 },
  miolo: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  aspas: { opacity: 0.35, height: undefined, marginBottom: -20 },
  linha: { width: 40, height: 2, opacity: 0.5 },
  marca: { position: 'absolute', alignSelf: 'center', opacity: 0.6, letterSpacing: 1 },
});
