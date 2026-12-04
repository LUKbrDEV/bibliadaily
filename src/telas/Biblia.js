import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, TouchableOpacity, FlatList, TextInput, StyleSheet, ScrollView, BackHandler, Alert } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import * as Speech from 'expo-speech';
import { useApp } from '../contexto';
import { Banner, talvezMostrarIntersticial } from '../anuncios';
import { listarVersoes, livrosDisponiveis, nomeLivro, capitulo, carregarVersao, buscar, referenciaLegivel, refParaString } from '../biblia';
import { ehNovoTestamento, DEUTEROCANONICOS } from '../livros';
import { cores, useCores, useEstilos } from '../tema';
import Livro3D from '../componentes/Livro3D';
import { Pressionavel3D } from '../componentes/efeitos3d';

const CORES_MARCA = ['#fde68a', '#bbf7d0', '#bfdbfe', '#fbcfe8', '#fed7aa', '#ddd6fe'];

export default function Biblia() {
  const cores = useCores();
  const styles = useEstilos(fazerEstilos);
  const { prefs, mudarPrefs, favoritos, alternarFavorito, abrirCard, marcacoes, marcar, premium, abrirPremium, destinoLeitura, setDestinoLeitura, perguntarIA } = useApp();
  const [livro, setLivro] = useState(null);
  const [lendo, setLendo] = useState(false);
  const [cap, setCap] = useState(null);
  const [selecionado, setSelecionado] = useState(null);
  const [termo, setTermo] = useState('');
  const [resultados, setResultados] = useState([]);

  const versoes = listarVersoes();
  const livros = useMemo(() => livrosDisponiveis(prefs.versao, prefs.tradicao), [prefs.versao, prefs.tradicao]);
  const totalCaps = livro ? (carregarVersao(prefs.versao)?.[livro]?.length || 0) : 0;
  const versos = livro && cap ? capitulo(prefs.versao, livro, cap) : [];

  // botão "voltar" do Android sobe um nível em vez de fechar o app
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (selecionado) { setSelecionado(null); return true; }
      if (cap) { setCap(null); return true; }
      if (livro) { setLivro(null); return true; }
      if (resultados.length) { setResultados([]); setTermo(''); return true; }
      return false;
    });
    return () => sub.remove();
  }, [selecionado, cap, livro, resultados]);

  // abrir direto um capítulo (vindo dos planos de leitura)
  useEffect(() => {
    if (destinoLeitura) {
      setLivro(destinoLeitura.livro); setCap(destinoLeitura.cap); setSelecionado(null); setResultados([]);
      setDestinoLeitura(null);
    }
  }, [destinoLeitura]);

  // para o áudio ao trocar de capítulo ou sair da tela
  useEffect(() => { Speech.stop(); setLendo(false); }, [livro, cap]);
  useEffect(() => () => Speech.stop(), []);

  function ouvir() {
    if (lendo) { Speech.stop(); setLendo(false); return; }
    // o Android limita o tamanho de cada fala, então o capítulo vai em partes
    const partes = [`${nomeLivro(livro)}, capítulo ${cap}.`];
    for (const v of versos.filter(Boolean)) {
      if ((partes[partes.length - 1] + ' ' + v).length > 3000) partes.push(v);
      else partes[partes.length - 1] += ' ' + v;
    }
    setLendo(true);
    const fim = () => setLendo(false);
    partes.forEach((p, i) => Speech.speak(p, {
      language: 'pt-BR', rate: prefs.velocidadeVoz || 1,
      ...(i === partes.length - 1 ? { onDone: fim } : {}),
      onStopped: fim, onError: fim,
    }));
  }

  function mudarCap(n) {
    setCap(n); setSelecionado(null);
    talvezMostrarIntersticial(premium);
  }

  function aplicarMarca(ref, cor) {
    if (!premium && cor !== CORES_MARCA[0]) return abrirPremium('marca-texto');
    marcar(ref, marcacoes[ref] === cor ? null : cor);
  }

  // se trocar para uma versão que não tem o livro aberto, volta para a lista
  useEffect(() => {
    if (livro && !livros.includes(livro)) { setLivro(null); setCap(null); }
  }, [livros]);

  function pesquisar() {
    const r = buscar(prefs.versao, termo);
    setResultados(r);
    if (!r.length) Alert.alert('Nada encontrado', 'Tente outra palavra (mínimo 3 letras).');
  }

  function abrirVerso(r) {
    setLivro(r.livro); setCap(r.cap); setResultados([]); setTermo('');
  }

  const refSel = selecionado ? refParaString({ livro, cap, ini: selecionado, fim: selecionado }) : null;

  if (!versoes.length) {
    return (
      <View style={styles.vazio}>
        <Text style={styles.vazioTitulo}>Nenhuma versão da Bíblia instalada</Text>
        <Text style={styles.vazioTxt}>No computador, dentro da pasta do projeto, rode:{'\n\n'}node scripts/baixar-biblias.js{'\n\n'}e depois recarregue o app.</Text>
      </View>
    );
  }

  const seletorVersao = (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, flexShrink: 0 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 16, paddingVertical: 10, alignItems: 'center' }}>
      {versoes.map((v) => (
        <TouchableOpacity key={v.id} onPress={() => mudarPrefs({ versao: v.id })} style={[styles.chip, prefs.versao === v.id && styles.chipAtivo]}>
          <Text style={[styles.chipTxt, prefs.versao === v.id && { color: '#fff' }]}>{v.sigla}</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  // ---------- Leitura do capítulo ----------
  if (livro && cap) {
    return (
      <View style={{ flex: 1 }}>
        <View style={styles.barra}>
          <TouchableOpacity onPress={() => { setCap(null); setSelecionado(null); }}><Text style={styles.voltar}>‹ {nomeLivro(livro)}</Text></TouchableOpacity>
          <Text style={styles.barraTitulo}>Capítulo {cap}</Text>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            <TouchableOpacity style={[styles.mini, lendo && { backgroundColor: cores.primaria }]} onPress={ouvir}><Text style={lendo ? { color: '#fff' } : null}>{lendo ? '⏹' : '🔊'}</Text></TouchableOpacity>
            <TouchableOpacity style={styles.mini} onPress={() => mudarPrefs({ tamanhoLeitura: Math.max(14, prefs.tamanhoLeitura - 2) })}><Text>A-</Text></TouchableOpacity>
            <TouchableOpacity style={styles.mini} onPress={() => mudarPrefs({ tamanhoLeitura: Math.min(30, prefs.tamanhoLeitura + 2) })}><Text>A+</Text></TouchableOpacity>
          </View>
        </View>
        {seletorVersao}
        <FlatList
          data={versos.map((t, i) => ({ n: i + 1, t })).filter((v) => v.t)}
          keyExtractor={(v) => String(v.n)}
          contentContainerStyle={{ padding: 18, paddingBottom: 140 }}
          renderItem={({ item }) => {
            const ref = refParaString({ livro, cap, ini: item.n, fim: item.n });
            const fav = favoritos.includes(ref);
            const cor = marcacoes[ref];
            return (
              <TouchableOpacity onPress={() => setSelecionado(selecionado === item.n ? null : item.n)}>
                <Text style={[styles.verso, { fontSize: prefs.tamanhoLeitura, lineHeight: prefs.tamanhoLeitura * 1.6 },
                  cor && { backgroundColor: cor }, selecionado === item.n && styles.versoSel, fav && styles.versoFav]}>
                  <Text style={styles.num}>{item.n} </Text>{item.t}
                </Text>
              </TouchableOpacity>
            );
          }}
          ListFooterComponent={
            <View style={styles.navCaps}>
              <TouchableOpacity disabled={cap <= 1} onPress={() => mudarCap(cap - 1)}>
                <Text style={[styles.navTxt, cap <= 1 && { opacity: 0.3 }]}>‹ Anterior</Text>
              </TouchableOpacity>
              <TouchableOpacity disabled={cap >= totalCaps} onPress={() => mudarCap(cap + 1)}>
                <Text style={[styles.navTxt, cap >= totalCaps && { opacity: 0.3 }]}>Próximo ›</Text>
              </TouchableOpacity>
            </View>
          }
        />
        <Banner premium={premium} />
        {selecionado && (
          <View style={styles.acoesVerso}>
            <Text style={styles.acoesRef}>{referenciaLegivel(refSel)}</Text>
            <View style={styles.coresMarca}>
              {CORES_MARCA.map((c, i) => (
                <TouchableOpacity key={c} onPress={() => aplicarMarca(refSel, c)} style={[styles.bolinha, { backgroundColor: c }, marcacoes[refSel] === c && styles.bolinhaAtiva]}>
                  {!premium && i > 0 && <Text style={{ fontSize: 9 }}>👑</Text>}
                </TouchableOpacity>
              ))}
            </View>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <BotaoAcao rotulo="🖼️ Fazer card" onPress={() => { abrirCard(refSel); setSelecionado(null); }} />
              <BotaoAcao rotulo={favoritos.includes(refSel) ? '❤️ Salvo' : '🤍 Favoritar'} onPress={() => alternarFavorito(refSel)} />
              <BotaoAcao rotulo="📋 Copiar" onPress={async () => {
                await Clipboard.setStringAsync(`${versos[selecionado - 1]} (${referenciaLegivel(refSel)})`);
                setSelecionado(null);
              }} />
            </View>
            <TouchableOpacity style={styles.botaoIA} onPress={() => {
              perguntarIA(`Explique ${referenciaLegivel(refSel)}: "${versos[selecionado - 1]}". Qual o contexto e o que significa para a minha vida hoje?`);
              setSelecionado(null);
            }}>
              <Text style={{ color: '#2b2118', fontWeight: '800' }}>✨ Explicar com o Assistente</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  }

  // ---------- Escolha do capítulo ----------
  if (livro) {
    return (
      <View style={{ flex: 1 }}>
        <View style={styles.barra}>
          <TouchableOpacity onPress={() => setLivro(null)}><Text style={styles.voltar}>‹ Livros</Text></TouchableOpacity>
          <Text style={styles.barraTitulo}>{nomeLivro(livro)}</Text>
          <View style={{ width: 60 }} />
        </View>
        <FlatList
          data={Array.from({ length: totalCaps }, (_, i) => i + 1)}
          numColumns={5}
          keyExtractor={(n) => String(n)}
          contentContainerStyle={{ padding: 14 }}
          renderItem={({ item }) => (
            <Pressionavel3D externo={styles.caixaCapExterno} style={styles.caixaCap} onPress={() => setCap(item)} intensidade={1.6}>
              <Text style={styles.caixaCapTxt}>{item}</Text>
            </Pressionavel3D>
          )}
        />
      </View>
    );
  }

  // ---------- Lista de livros + busca ----------
  const at = livros.filter((l) => !ehNovoTestamento(l));
  const nt = livros.filter((l) => ehNovoTestamento(l));

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.buscaCaixa}>
        <TextInput
          style={styles.busca}
          placeholder="Buscar na Bíblia (ex.: não temas)"
          placeholderTextColor={cores.suave}
          value={termo}
          onChangeText={setTermo}
          onSubmitEditing={pesquisar}
          returnKeyType="search"
        />
      </View>
      {seletorVersao}
      {resultados.length ? (
        <FlatList
          data={resultados}
          keyExtractor={(r) => refParaString(r)}
          contentContainerStyle={{ padding: 16 }}
          ListHeaderComponent={<TouchableOpacity onPress={() => setResultados([])}><Text style={styles.voltar}>‹ Voltar aos livros ({resultados.length} resultados)</Text></TouchableOpacity>}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.resultado} onPress={() => abrirVerso(item)}>
              <Text style={styles.resultadoRef}>{referenciaLegivel(item)}</Text>
              <Text style={styles.resultadoTxt}>{item.texto}</Text>
            </TouchableOpacity>
          )}
        />
      ) : (
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
          {!!at.length && <Text style={styles.secao}>Antigo Testamento</Text>}
          <View style={styles.grade}>{at.map((l) => <ItemLivro key={l} codigo={l} onPress={() => setLivro(l)} />)}</View>
          <Text style={styles.secao}>Novo Testamento</Text>
          <View style={styles.grade}>{nt.map((l) => <ItemLivro key={l} codigo={l} onPress={() => setLivro(l)} />)}</View>
          {prefs.tradicao === 'catolica' && !livros.some((l) => DEUTEROCANONICOS.includes(l)) && (
            <Text style={styles.aviso}>Esta versão não traz os livros deuterocanônicos (Tobias, Judite, Macabeus, Sabedoria, Eclesiástico, Baruque). Tente outra versão.</Text>
          )}
        </ScrollView>
      )}
    </View>
  );
}

function ItemLivro({ codigo, onPress }) {
  const cores = useCores();
  const styles = useEstilos(fazerEstilos);
  return <Livro3D codigo={codigo} onPress={onPress} />;
}

function BotaoAcao({ rotulo, onPress }) {
  const cores = useCores();
  const styles = useEstilos(fazerEstilos);
  return (
    <TouchableOpacity style={styles.botaoAcao} onPress={onPress}>
      <Text style={{ color: '#fff', fontWeight: '700', fontSize: 13 }}>{rotulo}</Text>
    </TouchableOpacity>
  );
}

const fazerEstilos = (cores) => StyleSheet.create({
  vazio: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30 },
  vazioTitulo: { fontSize: 18, fontWeight: '800', color: cores.texto, textAlign: 'center' },
  vazioTxt: { marginTop: 10, color: cores.suave, textAlign: 'center', lineHeight: 22 },
  barra: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 10 },
  barraTitulo: { fontSize: 17, fontWeight: '800', color: cores.texto },
  voltar: { color: cores.primaria, fontWeight: '700', fontSize: 15, paddingVertical: 6 },
  mini: { backgroundColor: cores.cartao, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
  chip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 18, backgroundColor: cores.superficie, borderWidth: 1, borderColor: cores.borda },
  chipAtivo: { backgroundColor: cores.primaria, borderColor: cores.primaria, boxShadow: '0px 4px 10px rgba(139,94,52,0.35)' },
  chipTxt: { color: cores.texto, fontWeight: '700' },
  verso: { color: cores.texto, marginBottom: 8, fontFamily: 'serif', borderRadius: 6 },
  versoSel: { backgroundColor: cores.destaque },
  versoFav: { textDecorationLine: 'underline', textDecorationColor: '#e07a5f' },
  num: { color: cores.primaria, fontWeight: '800', fontSize: 12 },
  navCaps: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 20 },
  navTxt: { color: cores.primaria, fontWeight: '800', fontSize: 16 },
  acoesVerso: { position: 'absolute', left: 12, right: 12, bottom: 12, backgroundColor: cores.texto, borderRadius: 16, padding: 14 },
  acoesRef: { color: '#fff', fontWeight: '800', marginBottom: 10 },
  botaoIA: { backgroundColor: '#e9c46a', borderRadius: 10, paddingVertical: 10, alignItems: 'center', marginTop: 8 },
  coresMarca: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  bolinha: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  bolinhaAtiva: { borderWidth: 3, borderColor: '#fff' },
  botaoAcao: { flex: 1, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 10, paddingVertical: 10, alignItems: 'center' },
  caixaCapExterno: { flex: 1 / 5, aspectRatio: 1, margin: 5 },
  caixaCap: { flex: 1, backgroundColor: cores.superficie, borderRadius: 14, alignItems: 'center', justifyContent: 'center', boxShadow: '0px 5px 10px rgba(60,30,10,0.14)', borderBottomWidth: 4, borderBottomColor: cores.borda },
  caixaCapTxt: { fontSize: 17, fontWeight: '700', color: cores.texto },
  buscaCaixa: { paddingHorizontal: 16, paddingTop: 12 },
  busca: { backgroundColor: cores.superficie, borderWidth: 1, borderColor: cores.borda, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: cores.texto },
  secao: { fontSize: 13, fontWeight: '800', color: cores.suave, textTransform: 'uppercase', letterSpacing: 1, marginTop: 10, marginBottom: 8 },
  grade: { flexDirection: 'row', flexWrap: 'wrap', gap: 9, paddingBottom: 6 },
  livro: { width: '31.5%', backgroundColor: cores.cartao, borderRadius: 10, paddingVertical: 12, paddingHorizontal: 8 },
  livroTxt: { color: cores.texto, fontWeight: '600', fontSize: 13, textAlign: 'center' },
  aviso: { marginTop: 16, color: cores.suave, fontStyle: 'italic' },
  resultado: { backgroundColor: cores.superficie, borderRadius: 12, padding: 12, marginTop: 10, borderWidth: 1, borderColor: cores.borda },
  resultadoRef: { fontWeight: '800', color: cores.primaria, marginBottom: 4 },
  resultadoTxt: { color: cores.texto, lineHeight: 20 },
});
