import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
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
import { cores } from './src/tema';

const ABAS = [
  { id: 'hoje', rotulo: 'Hoje', icone: '☀️', Tela: Hoje },
  { id: 'biblia', rotulo: 'Bíblia', icone: '📖', Tela: Biblia },
  { id: 'assistente', rotulo: 'Assistente', icone: '✨', Tela: Assistente },
  { id: 'planos', rotulo: 'Planos', icone: '🗓️', Tela: Planos },
  { id: 'salvos', rotulo: 'Salvos', icone: '❤️', Tela: Salvos },
  { id: 'ajustes', rotulo: 'Ajustes', icone: '⚙️', Tela: Ajustes },
];

function Conteudo() {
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
      <StatusBar style="dark" />
      <View style={{ flex: 1 }}><Atual /></View>
      <View style={styles.abas}>
        {ABAS.map((a) => (
          <TouchableOpacity key={a.id} style={styles.aba} onPress={() => setAba(a.id)}>
            <Text style={{ fontSize: 20, opacity: aba === a.id ? 1 : 0.45 }}>{a.icone}</Text>
            <Text numberOfLines={1} style={[styles.abaTxt, aba === a.id && { color: cores.primaria }]}>{a.rotulo}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <Premium />
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <Conteudo />
      </AppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  centro: { alignItems: 'center', justifyContent: 'center' },
  abas: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: cores.borda, backgroundColor: '#fff', paddingVertical: 8 },
  aba: { flex: 1, alignItems: 'center' },
  abaTxt: { fontSize: 10, fontWeight: '700', color: cores.suave, marginTop: 2 },
});
