import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, KeyboardAvoidingView, Platform, ActivityIndicator, Share, Alert } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { useApp } from '../contexto';
import { perguntar, denunciar, IA_CONFIGURADA } from '../ia';
import { textoRef, referenciaLegivel, lerRef, listarVersoes } from '../biblia';
import { refDoDia } from '../versiculos';
import { IA_PERGUNTAS_GRATIS, NOME_APP } from '../config';
import { cores, useCores, useEstilos } from '../tema';

const SUGESTOES = [
  '📖 Explique o versículo de hoje',
  '😟 Estou ansioso, o que a Bíblia diz?',
  '🙏 Escreva uma oração pela minha família',
  '☀️ Uma mensagem de bom dia com versículo',
  '💔 Versículos para quem está de luto',
  '🗓️ Por onde começo a ler a Bíblia?',
];

export default function Assistente() {
  const cores = useCores();
  const styles = useEstilos(fazerEstilos);
  const { prefs, premium, abrirPremium, conversa, setConversa, perguntaPendente, setPerguntaPendente, irParaLeitura, abrirCard } = useApp();
  const [texto, setTexto] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [restantes, setRestantes] = useState(null);
  const lista = useRef(null);

  useEffect(() => {
    if (perguntaPendente) { enviar(perguntaPendente); setPerguntaPendente(null); }
  }, [perguntaPendente]);

  function versiculoDoDia() {
    const ref = refDoDia();
    const t = textoRef(prefs.versao, ref) || listarVersoes().map((v) => textoRef(v.id, ref)).find(Boolean) || '';
    return `${referenciaLegivel(ref)} — "${t}"`;
  }

  async function enviar(mensagem) {
    // tira o emoji do começo das sugestões
    const msg = (mensagem ?? texto).trim().replace(/^[^\wÀ-ÿ"'(¿?!]+\s+/, '').trim();
    if (!msg || carregando) return;
    setTexto('');
    const nova = [...conversa, { papel: 'usuario', texto: msg }];
    setConversa(nova);
    setCarregando(true);
    const r = await perguntar(nova, { tradicao: prefs.tradicao, versiculoDoDia: versiculoDoDia() });
    setCarregando(false);

    if (r.limite) {
      setConversa([...nova, { papel: 'sistema', tipo: 'limite', texto: r.mensagem || 'Suas perguntas de hoje acabaram.' }]);
      if (!premium) abrirPremium('ia');
      return;
    }
    if (r.erro || !r.resposta) {
      setConversa([...nova, { papel: 'sistema', texto: r.erro || 'Não consegui responder agora. Tente de novo.' }]);
      return;
    }
    if (typeof r.restantes === 'number') setRestantes(r.restantes);
    setConversa([...nova, { papel: 'assistente', texto: r.resposta, refs: r.refs || [], pergunta: msg }]);
  }

  function opcoes(m) {
    Alert.alert('Resposta do assistente', '', [
      { text: 'Copiar', onPress: () => Clipboard.setStringAsync(m.texto) },
      { text: 'Compartilhar', onPress: () => Share.share({ message: `${m.texto}\n\nEnviado pelo app ${NOME_APP}` }) },
      { text: '🚩 Denunciar', onPress: () => Alert.alert('Denunciar resposta', 'Esta resposta é ofensiva, errada ou inadequada?', [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Denunciar', style: 'destructive', onPress: async () => {
          await denunciar({ pergunta: m.pergunta, resposta: m.texto, motivo: 'denunciado pelo usuário' });
          Alert.alert('Obrigado', 'Vamos analisar esta resposta.');
        } },
      ]) },
    ]);
  }

  const contador = premium ? '👑 Premium' : `${restantes ?? IA_PERGUNTAS_GRATIS} perguntas grátis hoje`;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.topo}>
        <View>
          <Text style={styles.titulo}>Assistente ✨</Text>
          <Text style={styles.suave}>{contador}</Text>
        </View>
        {!!conversa.length && (
          <TouchableOpacity onPress={() => setConversa([])}><Text style={styles.link}>Nova conversa</Text></TouchableOpacity>
        )}
      </View>

      <FlatList
        ref={lista}
        data={conversa}
        keyExtractor={(_, i) => String(i)}
        contentContainerStyle={{ padding: 16, paddingBottom: 20, flexGrow: 1 }}
        onContentSizeChange={() => lista.current?.scrollToEnd({ animated: true })}
        ListEmptyComponent={
          <View>
            <Text style={styles.boasVindas}>Pergunte sobre a Bíblia, peça uma oração ou um versículo para o que você está sentindo. 🙏</Text>
            {!IA_CONFIGURADA && <Text style={styles.aviso}>Configuração pendente: preencha SUPABASE_URL e SUPABASE_ANON_KEY em src/config.js.</Text>}
            <View style={styles.sugestoes}>
              {SUGESTOES.map((s) => (
                <TouchableOpacity key={s} style={styles.sugestao} onPress={() => enviar(s)}>
                  <Text style={styles.sugestaoTxt}>{s}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        }
        renderItem={({ item }) => {
          if (item.papel === 'usuario') {
            return <View style={[styles.balao, styles.balaoUsuario]}><Text style={styles.txtUsuario}>{item.texto}</Text></View>;
          }
          if (item.papel === 'sistema') {
            return (
              <View style={styles.sistema}>
                <Text style={styles.sistemaTxt}>{item.texto}</Text>
                {item.tipo === 'limite' && !premium && (
                  <TouchableOpacity style={styles.botaoPremium} onPress={() => abrirPremium('ia')}>
                    <Text style={styles.botaoPremiumTxt}>👑 Perguntas ilimitadas com o Premium</Text>
                  </TouchableOpacity>
                )}
              </View>
            );
          }
          return (
            <TouchableOpacity activeOpacity={0.8} onLongPress={() => opcoes(item)} style={[styles.balao, styles.balaoIA]}>
              <Text style={styles.txtIA}>{item.texto}</Text>
              {!!item.refs?.length && (
                <View style={styles.refs}>
                  {item.refs.map((ref) => {
                    const r = lerRef(ref);
                    if (!r) return null;
                    return (
                      <View key={ref} style={styles.ref}>
                        <TouchableOpacity onPress={() => irParaLeitura(r.livro, r.cap)}>
                          <Text style={styles.refTxt}>📖 {referenciaLegivel(ref)}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => abrirCard(ref)}><Text style={styles.refCard}>🖼️</Text></TouchableOpacity>
                      </View>
                    );
                  })}
                </View>
              )}
              <TouchableOpacity onPress={() => opcoes(item)}><Text style={styles.mais}>Copiar · Compartilhar · Denunciar</Text></TouchableOpacity>
            </TouchableOpacity>
          );
        }}
        ListFooterComponent={carregando ? (
          <View style={[styles.balao, styles.balaoIA, { flexDirection: 'row', gap: 8, alignItems: 'center' }]}>
            <ActivityIndicator color={cores.primaria} /><Text style={styles.suave}>Pensando…</Text>
          </View>
        ) : null}
      />

      <Text style={styles.aviso2}>Respostas geradas por IA podem conter erros. Confira sempre na Bíblia.</Text>
      <View style={styles.entrada}>
        <TextInput
          style={styles.input}
          value={texto}
          onChangeText={setTexto}
          placeholder="Escreva sua pergunta…"
          placeholderTextColor={cores.suave}
          multiline
          maxLength={1000}
        />
        <TouchableOpacity style={[styles.enviar, (!texto.trim() || carregando) && { opacity: 0.4 }]} onPress={() => enviar()} disabled={!texto.trim() || carregando}>
          <Text style={{ color: '#fff', fontSize: 18 }}>➤</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const fazerEstilos = (cores) => StyleSheet.create({
  topo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingTop: 12 },
  titulo: { fontSize: 24, fontWeight: '800', color: cores.texto },
  suave: { color: cores.suave, fontSize: 12 },
  link: { color: cores.primaria, fontWeight: '700' },
  boasVindas: { color: cores.texto, fontSize: 16, lineHeight: 23, textAlign: 'center', marginTop: 20, marginHorizontal: 10 },
  aviso: { color: '#c0392b', textAlign: 'center', marginTop: 10, fontSize: 12 },
  sugestoes: { marginTop: 20, gap: 8 },
  sugestao: { backgroundColor: cores.superficie, borderWidth: 1, borderColor: cores.borda, borderRadius: 14, padding: 14 },
  sugestaoTxt: { color: cores.texto, fontWeight: '600' },
  balao: { borderRadius: 18, padding: 14, marginBottom: 10, maxWidth: '88%' },
  balaoUsuario: { backgroundColor: cores.primaria, alignSelf: 'flex-end', borderBottomRightRadius: 4 },
  balaoIA: { backgroundColor: cores.superficie, alignSelf: 'flex-start', borderBottomLeftRadius: 4, borderWidth: 1, borderColor: cores.borda },
  txtUsuario: { color: '#fff', fontSize: 15, lineHeight: 21 },
  txtIA: { color: cores.texto, fontSize: 15, lineHeight: 22 },
  refs: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  ref: { flexDirection: 'row', alignItems: 'center', backgroundColor: cores.cartao, borderRadius: 12, paddingLeft: 10 },
  refTxt: { color: cores.texto, fontWeight: '700', fontSize: 12, paddingVertical: 6 },
  refCard: { paddingHorizontal: 8, paddingVertical: 6 },
  mais: { color: cores.suave, fontSize: 11, marginTop: 10 },
  sistema: { alignSelf: 'center', backgroundColor: cores.cartao, borderRadius: 12, padding: 12, marginBottom: 10, maxWidth: '92%' },
  sistemaTxt: { color: cores.texto, textAlign: 'center' },
  botaoPremium: { backgroundColor: '#2b2118', borderRadius: 10, padding: 10, marginTop: 8 },
  botaoPremiumTxt: { color: '#e9c46a', fontWeight: '800', textAlign: 'center' },
  aviso2: { color: cores.suave, fontSize: 10, textAlign: 'center', paddingHorizontal: 16 },
  entrada: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, padding: 10, borderTopWidth: 1, borderTopColor: cores.borda, backgroundColor: cores.superficie },
  input: { flex: 1, maxHeight: 110, backgroundColor: cores.fundo, borderRadius: 18, paddingHorizontal: 14, paddingVertical: 10, fontSize: 15, color: cores.texto },
  enviar: { width: 44, height: 44, borderRadius: 22, backgroundColor: cores.primaria, alignItems: 'center', justifyContent: 'center' },
});
