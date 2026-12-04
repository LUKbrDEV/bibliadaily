import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, StyleSheet, ActivityIndicator, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { AppProvider, useApp } from './src/contexto';
import Hoje from './src/telas/Hoje';
import Biblia from './src/telas/Biblia';
import Planos from './src/telas/Planos';
import Assistente from './src/telas/Assistente';
import Salvos from './src/telas/Salvos';
import Ajustes from './src/telas/Ajustes';
import Premium from './src/telas/Premium';
import BoasVindas from './src/telas/BoasVindas';
import { listarVersoes } from './src/biblia';
import { cores, useCores, useEstilos, TemaProvider } from './src/tema';
import { useCarregarFontes } from './src/fontes';

const ABAS = [
  { id: 'hoje', rotulo: 'Hoje', icone: '☀️', Tela: Hoje },
  { id: 'biblia', rotulo: 'Bíblia', icone: '📖', Tela: Biblia },
  { id: 'assistente', rotulo: 'Assistente', icone: '✨', Tela: Assistente },
  { id: 'planos', rotulo: 'Planos', icone: '🗓️', Tela: Planos },
  { id: 'salvos', rotulo: 'Salvos', icone: '❤️', Tela: Salvos },
  { id: 'ajustes', rotulo: 'Ajustes', icone: '⚙️', Tela: Ajustes },
];

function Conteudo() {
  const { prefs } = useApp();
  return (
    <TemaProvider modo={prefs.tema || 'auto'}>
      <Interface />
    </TemaProvider>
  );
}

function Interface() {
  const cores = useCores();
  const styles = useEstilos(fazerEstilos);
  const { carregado, prefs, aba, setAba } = useApp();

  if (!carregado) {
    return <View style={[styles.tela, styles.centro]}><ActivityIndicator color={cores.primaria} /></View>;
  }

  if (!listarVersoes().length) {
    return (
      <View style={[styles.tela, styles.centro, { padding: 30 }]}>
        <Text style={{ fontSize: 18, fontWeight: '800', color: cores.texto, textAlign: 'center' }}>Falta baixar as versões da Bíblia</Text>
        <Text style={{ color: cores.suave, textAlign: 'center', marginTop: 10, lineHeight: 22 }}>
          No computador, dentro da pasta do projeto, rode:{'\n\n'}node scripts/baixar-biblias.js
        </Text>
      </View>
    );
  }

  if (!prefs.boasVindasFeitas) return <BoasVindas />;

  const Atual = ABAS.find((a) => a.id === aba)?.Tela || Hoje;

  return (
    <SafeAreaView style={styles.tela} edges={['top', 'bottom']}>
      <StatusBar style={cores.escuro ? 'light' : 'dark'} />
      <View style={{ flex: 1 }}><Atual /></View>
      <BarraAbas aba={aba} setAba={setAba} />
      <Premium />
    </SafeAreaView>
  );
}

// Barra de abas flutuante: uma "pílula" colorida desliza até a aba tocada, esticando no caminho,
// e o ícone da aba nova dá um pulinho com giro.
function BarraAbas({ aba, setAba }) {
  const cores = useCores();
  const styles = useEstilos(fazerEstilos);
  const [largura, setLargura] = useState(0);
  const idx = Math.max(0, ABAS.findIndex((a) => a.id === aba));
  const pos = useRef(new Animated.Value(idx)).current;
  const estica = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    estica.setValue(0);
    Animated.parallel([
      Animated.spring(pos, { toValue: idx, friction: 7, tension: 80, useNativeDriver: true }),
      Animated.spring(estica, { toValue: 1, friction: 5, tension: 60, useNativeDriver: true }),
    ]).start();
  }, [idx]);

  const w = largura / ABAS.length;
  return (
    <View style={styles.abas} onLayout={(e) => setLargura(e.nativeEvent.layout.width - 12)}>
      {largura > 0 && (
        <Animated.View pointerEvents="none" style={[styles.indicador, {
          width: w - 6,
          transform: [
            { translateX: pos.interpolate({ inputRange: [0, ABAS.length - 1], outputRange: [3, 3 + (ABAS.length - 1) * w] }) },
            { scaleX: estica.interpolate({ inputRange: [0, 0.4, 1], outputRange: [1, 1.35, 1] }) },
            { scaleY: estica.interpolate({ inputRange: [0, 0.4, 1], outputRange: [1, 0.86, 1] }) },
          ],
        }]}>
          <LinearGradient colors={['#d4a373', '#8b5e34']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
        </Animated.View>
      )}
      {ABAS.map((a, i) => <ItemAba key={a.id} aba={a} ativa={i === idx} onPress={() => setAba(a.id)} />)}
    </View>
  );
}

function ItemAba({ aba, ativa, onPress }) {
  const cores = useCores();
  const styles = useEstilos(fazerEstilos);
  const v = useRef(new Animated.Value(ativa ? 1 : 0)).current;
  const toque = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(v, { toValue: ativa ? 1 : 0, friction: 4, tension: 140, useNativeDriver: true }).start();
  }, [ativa]);
  const apertar = () => Animated.spring(toque, { toValue: 1, speed: 50, bounciness: 0, useNativeDriver: true }).start();
  const soltar = () => Animated.spring(toque, { toValue: 0, speed: 20, bounciness: 14, useNativeDriver: true }).start();
  return (
    <Pressable style={styles.aba} onPress={onPress} onPressIn={apertar} onPressOut={soltar}>
      <Animated.View style={{
        alignItems: 'center',
        transform: [
          { scale: Animated.multiply(v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.18] }), toque.interpolate({ inputRange: [0, 1], outputRange: [1, 0.85] })) },
          { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [2, -2] }) },
          { rotate: v.interpolate({ inputRange: [0, 0.5, 1], outputRange: ['0deg', '-14deg', '0deg'] }) },
        ],
      }}>
        <Text style={{ fontSize: 19, opacity: ativa ? 1 : 0.5 }}>{aba.icone}</Text>
      </Animated.View>
      <Text numberOfLines={1} style={[styles.abaTxt, ativa && styles.abaTxtAtiva]}>{aba.rotulo}</Text>
    </Pressable>
  );
}

export default function App() {
  useCarregarFontes(); // fontes dos cards (Google Fonts)
  return (
    <SafeAreaProvider>
      <AppProvider>
        <Conteudo />
      </AppProvider>
    </SafeAreaProvider>
  );
}

const fazerEstilos = (cores) => StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  centro: { alignItems: 'center', justifyContent: 'center' },
  abas: {
    flexDirection: 'row', backgroundColor: cores.superficie, marginHorizontal: 12, marginBottom: 8, marginTop: 4,
    borderRadius: 24, padding: 6, boxShadow: '0px 10px 24px rgba(60,30,10,0.18)',
  },
  indicador: { position: 'absolute', top: 6, bottom: 6, left: 6, borderRadius: 18, overflow: 'hidden', boxShadow: '0px 6px 14px rgba(139,94,52,0.45)' },
  aba: { flex: 1, alignItems: 'center', paddingVertical: 6 },
  abaTxt: { fontSize: 10, fontWeight: '700', color: cores.suave, marginTop: 2 },
  abaTxtAtiva: { color: '#fff', fontWeight: '900' },
});
