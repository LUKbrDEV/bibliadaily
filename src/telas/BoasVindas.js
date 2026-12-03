import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../contexto';
import { pedirPermissao } from '../notificacoes';
import { NOME_APP } from '../config';

const HORAS = [5, 6, 7, 8, 9, 12];

export default function BoasVindas() {
  const { mudarPrefs } = useApp();
  const [passo, setPasso] = useState(0);
  const [tradicao, setTradicao] = useState('evangelica');
  const [hora, setHora] = useState(7);

  async function concluir(querLembrete) {
    if (querLembrete) await pedirPermissao();
    mudarPrefs({ tradicao, horaLembrete: querLembrete ? hora : null, boasVindasFeitas: true });
  }

  return (
    <LinearGradient colors={['#f6d365', '#fda085']} style={styles.tela}>
      {passo === 0 && (
        <View style={styles.miolo}>
          <Text style={styles.emoji}>✝️</Text>
          <Text style={styles.titulo}>Bem-vindo ao {NOME_APP}</Text>
          <Text style={styles.txt}>Todo dia um versículo em um card lindo, pronto para postar no seu status.</Text>
          <Botao rotulo="Começar" onPress={() => setPasso(1)} />
        </View>
      )}

      {passo === 1 && (
        <View style={styles.miolo}>
          <Text style={styles.titulo}>Qual é a sua tradição?</Text>
          <Text style={styles.txt}>Isso define quais livros aparecem na Bíblia. Dá para mudar depois nos Ajustes.</Text>
          <Opcao ativo={tradicao === 'evangelica'} rotulo="Evangélica (66 livros)" onPress={() => setTradicao('evangelica')} />
          <Opcao ativo={tradicao === 'catolica'} rotulo="Católica (73 livros)" onPress={() => setTradicao('catolica')} />
          <Botao rotulo="Continuar" onPress={() => setPasso(2)} />
        </View>
      )}

      {passo === 2 && (
        <View style={styles.miolo}>
          <Text style={styles.emoji}>🔔</Text>
          <Text style={styles.titulo}>Que horas quer receber o versículo?</Text>
          <View style={styles.horas}>
            {HORAS.map((h) => (
              <TouchableOpacity key={h} onPress={() => setHora(h)} style={[styles.hora, hora === h && styles.horaAtiva]}>
                <Text style={[styles.horaTxt, hora === h && { color: '#fff' }]}>{h}h</Text>
              </TouchableOpacity>
            ))}
          </View>
          <Botao rotulo="Ativar lembrete" onPress={() => concluir(true)} />
          <TouchableOpacity onPress={() => concluir(false)}><Text style={styles.pular}>Agora não</Text></TouchableOpacity>
        </View>
      )}
    </LinearGradient>
  );
}

const Botao = ({ rotulo, onPress }) => (
  <TouchableOpacity style={styles.botao} onPress={onPress}><Text style={styles.botaoTxt}>{rotulo}</Text></TouchableOpacity>
);
const Opcao = ({ ativo, rotulo, onPress }) => (
  <TouchableOpacity style={[styles.opcao, ativo && styles.opcaoAtiva]} onPress={onPress}>
    <Text style={[styles.opcaoTxt, ativo && { color: '#fff' }]}>{rotulo}</Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  tela: { flex: 1, justifyContent: 'center', padding: 28 },
  miolo: { alignItems: 'stretch' },
  emoji: { fontSize: 54, textAlign: 'center' },
  titulo: { fontSize: 26, fontWeight: '900', color: '#3b1f0e', textAlign: 'center', marginTop: 10 },
  txt: { color: '#5a3520', textAlign: 'center', marginTop: 10, fontSize: 16, lineHeight: 22, marginBottom: 20 },
  botao: { backgroundColor: '#3b1f0e', borderRadius: 16, paddingVertical: 16, alignItems: 'center', marginTop: 20 },
  botaoTxt: { color: '#fff', fontWeight: '800', fontSize: 17 },
  opcao: { backgroundColor: 'rgba(255,255,255,0.6)', borderRadius: 14, padding: 16, marginTop: 10 },
  opcaoAtiva: { backgroundColor: '#3b1f0e' },
  opcaoTxt: { color: '#3b1f0e', fontWeight: '700', textAlign: 'center', fontSize: 16 },
  horas: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10, marginTop: 20 },
  hora: { backgroundColor: 'rgba(255,255,255,0.6)', borderRadius: 14, paddingVertical: 12, width: 70, alignItems: 'center' },
  horaAtiva: { backgroundColor: '#3b1f0e' },
  horaTxt: { color: '#3b1f0e', fontWeight: '800', fontSize: 16 },
  pular: { textAlign: 'center', color: '#5a3520', marginTop: 16, fontWeight: '600' },
});
