import React, { useEffect, useState } from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator, Linking, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../contexto';
import { buscarPlanos, comprar, restaurar, MODO_SIMULADO } from '../premium';
import { URL_PRIVACIDADE, URL_TERMOS, NOME_APP } from '../config';

const BENEFICIOS = [
  ['✨', 'Assistente bíblico à vontade', 'Perguntas, orações e explicações sem o limite diário'],
  ['🚫', 'Sem anúncios', 'Leia e poste sem interrupções'],
  ['🎨', 'Todos os modelos e fontes', 'Inclui o card com a sua foto e as fontes Clássica, Antiga e Manuscrita'],
  ['🪄', 'Card sem marca d’água', 'Só o versículo, do jeito que você quiser'],
  ['📖', 'Todos os planos de leitura', 'Bíblia em 1 ano, Evangelhos, Novo Testamento'],
  ['🖍️', 'Marca-texto colorido', '6 cores para destacar versículos'],
  ['🌙', 'Lembrete da noite', 'Um versículo antes de dormir'],
];

export default function Premium() {
  const { paywall, fecharPremium, premium, setPremium } = useApp();
  const [planos, setPlanos] = useState(null);
  const [escolhido, setEscolhido] = useState('anual');
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    if (paywall && !planos) buscarPlanos().then(setPlanos);
  }, [paywall]);

  async function assinar() {
    const plano = planos?.find((p) => p.id === escolhido);
    if (!plano) return;
    setOcupado(true);
    const ok = await comprar(plano);
    setOcupado(false);
    if (ok) {
      setPremium(true);
      fecharPremium();
      Alert.alert('Bem-vindo ao Premium! 👑', 'Obrigado por apoiar o BibliaDaily. Que Deus abençoe!');
    }
  }

  async function restaurarCompras() {
    setOcupado(true);
    const ok = await restaurar();
    setOcupado(false);
    if (ok) { setPremium(true); fecharPremium(); Alert.alert('Compras restauradas', 'Seu Premium está ativo.'); }
    else Alert.alert('Nada encontrado', 'Não há assinatura ativa nesta conta do Google Play.');
  }

  return (
    <Modal visible={!!paywall} animationType="slide" onRequestClose={fecharPremium}>
      <LinearGradient colors={['#1a1410', '#3a2a1a']} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.tela}>
          <TouchableOpacity onPress={fecharPremium} style={styles.fechar}><Text style={styles.fecharTxt}>✕</Text></TouchableOpacity>
          <Text style={styles.coroa}>👑</Text>
          <Text style={styles.titulo}>{NOME_APP} Premium</Text>
          <Text style={styles.subtitulo}>Mais beleza nos seus cards e mais tempo na Palavra.</Text>

          {premium ? (
            <Text style={styles.ativo}>Seu Premium está ativo. Obrigado! 🙏</Text>
          ) : (
            <>
              <View style={{ marginTop: 18 }}>
                {BENEFICIOS.map(([ic, t, d]) => (
                  <View key={t} style={styles.beneficio}>
                    <Text style={styles.benIcone}>{ic}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.benTitulo}>{t}</Text>
                      <Text style={styles.benDesc}>{d}</Text>
                    </View>
                  </View>
                ))}
              </View>

              {!planos ? <ActivityIndicator color="#e9c46a" style={{ marginTop: 20 }} /> : planos.map((p) => (
                <TouchableOpacity key={p.id} onPress={() => setEscolhido(p.id)} style={[styles.plano, escolhido === p.id && styles.planoAtivo]}>
                  {p.destaque && <Text style={styles.selo}>MAIS ESCOLHIDO</Text>}
                  <View style={{ flex: 1 }}>
                    <Text style={styles.planoTitulo}>{p.titulo}</Text>
                    <Text style={styles.planoDetalhe}>{p.detalhe}</Text>
                  </View>
                  <Text style={styles.planoPreco}>{p.preco}</Text>
                </TouchableOpacity>
              ))}

              <TouchableOpacity style={[styles.botao, ocupado && { opacity: 0.6 }]} onPress={assinar} disabled={ocupado || !planos}>
                {ocupado ? <ActivityIndicator color="#1a1410" /> : <Text style={styles.botaoTxt}>Continuar</Text>}
              </TouchableOpacity>

              <Text style={styles.letraMiuda}>
                Assinaturas renovam automaticamente até serem canceladas no Google Play. Cancele quando quiser em Play Store › Pagamentos e assinaturas.
              </Text>
              <TouchableOpacity onPress={restaurarCompras}><Text style={styles.linkClaro}>Restaurar compras</Text></TouchableOpacity>
              {MODO_SIMULADO && <Text style={styles.simulado}>Modo de teste: as compras são simuladas.</Text>}
            </>
          )}

          <View style={styles.links}>
            <Text style={styles.link} onPress={() => Linking.openURL(URL_TERMOS)}>Termos de uso</Text>
            <Text style={styles.link} onPress={() => Linking.openURL(URL_PRIVACIDADE)}>Privacidade</Text>
          </View>
        </ScrollView>
      </LinearGradient>
    </Modal>
  );
}

const ouro = '#e9c46a';
const styles = StyleSheet.create({
  tela: { padding: 24, paddingBottom: 50 },
  fechar: { alignSelf: 'flex-end', padding: 6 },
  fecharTxt: { color: '#bfae96', fontSize: 22 },
  coroa: { fontSize: 46, textAlign: 'center' },
  titulo: { color: ouro, fontSize: 28, fontWeight: '900', textAlign: 'center', marginTop: 6 },
  subtitulo: { color: '#d9cbb5', textAlign: 'center', marginTop: 6 },
  ativo: { color: '#fff', textAlign: 'center', marginTop: 30, fontSize: 16 },
  beneficio: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  benIcone: { fontSize: 22, width: 32, textAlign: 'center' },
  benTitulo: { color: '#fff', fontWeight: '800' },
  benDesc: { color: '#bfae96', fontSize: 12 },
  plano: { flexDirection: 'row', alignItems: 'center', borderWidth: 2, borderColor: '#5a4630', borderRadius: 16, padding: 16, marginTop: 12 },
  planoAtivo: { borderColor: ouro, backgroundColor: 'rgba(233,196,106,0.08)' },
  selo: { position: 'absolute', top: -10, left: 14, backgroundColor: ouro, color: '#1a1410', fontSize: 10, fontWeight: '900', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, overflow: 'hidden' },
  planoTitulo: { color: '#fff', fontWeight: '800', fontSize: 16 },
  planoDetalhe: { color: '#bfae96', fontSize: 12, marginTop: 2 },
  planoPreco: { color: ouro, fontWeight: '900', fontSize: 17 },
  botao: { backgroundColor: ouro, borderRadius: 16, paddingVertical: 16, alignItems: 'center', marginTop: 20 },
  botaoTxt: { color: '#1a1410', fontWeight: '900', fontSize: 17 },
  letraMiuda: { color: '#8f7f69', fontSize: 11, textAlign: 'center', marginTop: 12, lineHeight: 16 },
  linkClaro: { color: '#d9cbb5', textAlign: 'center', marginTop: 12, textDecorationLine: 'underline' },
  simulado: { color: '#f4a261', textAlign: 'center', marginTop: 10, fontSize: 12 },
  links: { flexDirection: 'row', justifyContent: 'center', gap: 20, marginTop: 24 },
  link: { color: '#8f7f69', fontSize: 12, textDecorationLine: 'underline' },
});
