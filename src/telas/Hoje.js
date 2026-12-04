import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import * as MediaLibrary from 'expo-media-library/legacy'; // SDK 58: funções clássicas ficam em /legacy
import * as ImagePicker from 'expo-image-picker';
import * as Clipboard from 'expo-clipboard';

import CardVersiculo from '../componentes/CardVersiculo';
import { CardInclinavel, Pressionavel3D, Pulsar } from '../componentes/efeitos3d';
import { MODELOS } from '../modelos';
import { FONTES, fontePorId } from '../fontes';
import { TEMAS, refDoDia, refAleatoria } from '../versiculos';
import { textoRef, referenciaLegivel, listarVersoes, infoVersao } from '../biblia';
import { talvezMostrarIntersticial } from '../anuncios';
import { useApp } from '../contexto';
import { MODELOS_GRATIS, NOME_APP } from '../config';
import { cores, useCores, useEstilos } from '../tema';

// Pega o texto na versão escolhida; se ela não tiver o livro (ex.: só NT), usa outra versão
function textoComReserva(versaoId, ref) {
  const t = textoRef(versaoId, ref);
  if (t) return { texto: t, sigla: infoVersao(versaoId)?.sigla };
  for (const v of listarVersoes()) {
    const t2 = textoRef(v.id, ref);
    if (t2) return { texto: t2, sigla: v.sigla };
  }
  return { texto: '', sigla: '' };
}

export default function Hoje() {
  const cores = useCores();
  const styles = useEstilos(fazerEstilos);
  const app = useApp();
  const { prefs, mudarPrefs, favoritos, alternarFavorito, refCard, setRefCard, sequencia, premium, desbloqueado, desbloquearComAnuncio, abrirPremium, perguntarIA } = app;
  const { width, height } = useWindowDimensions();
  // o card se ajusta à altura da tela para o "Postar no status" e as ações ficarem visíveis sem rolar
  const largura = Math.round(Math.max(220, Math.min(width - 40, 420, ((height - 440) * 9) / 16)));
  const cardRef = useRef(null);
  const giroRef = useRef(null);
  const historico = useRef([]); // versículos anteriores, para arrastar de volta
  const altura = Math.round((largura * 16) / 9);
  const efeitos = prefs.efeito3d !== false;
  // troca o versículo com o card girando em 3D
  const mudar = (novaRef) => {
    setRef((atual) => {
      if (atual !== novaRef) historico.current = [...historico.current.slice(-30), atual];
      return novaRef;
    });
  };
  const trocar = (novaRef) => (giroRef.current && efeitos ? giroRef.current.girar(() => mudar(novaRef)) : mudar(novaRef));

  // arrastou para a esquerda: próximo versículo; para a direita: volta ao anterior
  function deslizou(direcao) {
    if (direcao > 0 && historico.current.length) {
      const anterior = historico.current[historico.current.length - 1];
      historico.current = historico.current.slice(0, -1);
      setRef(anterior);
    } else {
      mudar(refAleatoria(tema));
    }
  }
  const [tema, setTema] = useState('hoje');
  const [ref, setRef] = useState(refDoDia());
  const [foto, setFoto] = useState(null);
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    if (refCard) { trocar(refCard); setTema(null); setRefCard(null); }
  }, [refCard]);

  const { texto, sigla } = useMemo(() => textoComReserva(prefs.versao, ref), [prefs.versao, ref]);
  const podeModelo = (i) => i < MODELOS_GRATIS || desbloqueado(`modelo_${i}`);
  const idxModelo = podeModelo(prefs.modelo) ? prefs.modelo : 0;
  const podeFonte = (f) => !f.premium || desbloqueado(`fonte_${f.id}`);
  const fonteEscolhida = fontePorId(prefs.fonteCard);
  const fonte = podeFonte(fonteEscolhida) ? fonteEscolhida : FONTES[0];
  const modelo = MODELOS[idxModelo] || MODELOS[0];
  const marcaDagua = premium ? prefs.marcaDagua : true;
  const ehFavorito = favoritos.includes(ref);
  const hoje = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });

  function escolherTema(id) {
    setTema(id);
    trocar(id === 'hoje' ? refDoDia() : refAleatoria(id));
  }

  const gerarImagem = () => captureRef(cardRef, { format: 'png', quality: 1, width: 1080, height: 1920, result: 'tmpfile' });

  async function postar() {
    try {
      setOcupado(true);
      const uri = await gerarImagem();
      if (!(await Sharing.isAvailableAsync())) return Alert.alert('Ops', 'Compartilhamento não disponível neste aparelho.');
      await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: 'Postar no status' });
      talvezMostrarIntersticial(premium);
    } catch (e) {
      Alert.alert('Não deu para gerar o card', String(e?.message || e));
    } finally {
      setOcupado(false);
    }
  }

  async function salvar() {
    setOcupado(true);
    try {
      const uri = await gerarImagem();
      try {
        // No Android 10+ salvar na galeria não precisa de permissão
        await MediaLibrary.saveToLibraryAsync(uri);
      } catch {
        const perm = await MediaLibrary.requestPermissionsAsync(true);
        if (!perm.granted) throw new Error('permissão negada');
        await MediaLibrary.saveToLibraryAsync(uri);
      }
      Alert.alert('Salvo!', 'O card está na sua galeria.');
    } catch (e) {
      Alert.alert('Não deu para salvar', 'Use "Postar no status" e escolha "Salvar".\n\n' + String(e?.message || e));
    } finally {
      setOcupado(false);
    }
  }

  async function copiar() {
    await Clipboard.setStringAsync(`"${texto}"\n— ${referenciaLegivel(ref)} (${sigla})\n\nEnviado pelo app ${NOME_APP}`);
    Alert.alert('Copiado!', 'Cole no WhatsApp ou onde quiser.');
  }

  async function escolherFoto() {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.9 });
    if (!r.canceled && r.assets?.[0]?.uri) {
      setFoto(r.assets[0].uri);
      mudarPrefs({ modelo: MODELOS.findIndex((m) => m.foto) });
    }
  }

  function oferecerDesbloqueio(i) {
    Alert.alert(`Modelo "${MODELOS[i].nome}" ✨`, 'Este modelo faz parte do Premium.', [
      { text: 'Agora não', style: 'cancel' },
      { text: '🎬 Assistir anúncio (24h)', onPress: async () => { if (await desbloquearComAnuncio(`modelo_${i}`)) mudarPrefs({ modelo: i }); } },
      { text: '👑 Ver Premium', onPress: () => abrirPremium('modelos') },
    ]);
  }

  function escolherFonte(f) {
    if (podeFonte(f)) return mudarPrefs({ fonteCard: f.id });
    Alert.alert(`Fonte "${f.nome}" ✨`, 'Esta fonte faz parte do Premium.', [
      { text: 'Agora não', style: 'cancel' },
      { text: '🎬 Assistir anúncio (24h)', onPress: async () => { if (await desbloquearComAnuncio(`fonte_${f.id}`)) mudarPrefs({ fonteCard: f.id }); } },
      { text: '👑 Ver Premium', onPress: () => abrirPremium('fontes') },
    ]);
  }

  function escolherModelo(i) {
    if (!podeModelo(i)) return oferecerDesbloqueio(i);
    if (MODELOS[i].foto && !foto) return escolherFoto();
    mudarPrefs({ modelo: i });
  }

  return (
    <ScrollView contentContainerStyle={styles.tela}>
      <View style={styles.topo}>
        <View>
          <Text style={styles.data}>{hoje}</Text>
          <Text style={styles.titulo}>Seu versículo de hoje</Text>
        </View>
        <View style={styles.sequencia}>
          <Pulsar><Text style={styles.sequenciaNum}>🔥 {sequencia}</Text></Pulsar>
          <Text style={styles.sequenciaTxt}>{sequencia === 1 ? 'dia' : 'dias'}</Text>
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.temas} contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}>
        {TEMAS.map((t) => (
          <TouchableOpacity key={t.id} onPress={() => escolherTema(t.id)} style={[styles.chip, tema === t.id && styles.chipAtivo]}>
            <Text style={[styles.chipTxt, tema === t.id && styles.chipTxtAtivo]}>{t.emoji} {t.nome}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={{ alignItems: 'center', paddingVertical: 6 }}>
        <CardInclinavel ref={giroRef} largura={largura} altura={altura} ativo={efeitos} onDeslizar={deslizou}>
          <CardVersiculo ref={cardRef} texto={texto} referencia={referenciaLegivel(ref)} sigla={sigla}
            modelo={modelo} foto={foto} largura={largura} marcaDagua={marcaDagua} fonte={fonte} />
        </CardInclinavel>
        <Text style={styles.dica}>← Arraste para trocar o versículo →</Text>
      </View>


      <Pressionavel3D externo={{ marginHorizontal: 20 }} style={[styles.botaoPrincipal, ocupado && { opacity: 0.6 }]} onPress={postar} disabled={ocupado}>
        <LinearGradient colors={['#3ee07f', '#1fae57']} style={styles.botaoGradiente}>
          <Text style={styles.botaoPrincipalTxt}>📲 Postar no status</Text>
        </LinearGradient>
      </Pressionavel3D>

      <View style={styles.acoes}>
        <Acao rotulo={ehFavorito ? '❤️ Salvo' : '🤍 Salvar'} onPress={() => alternarFavorito(ref)} />
        <Acao rotulo="🔀 Outro" onPress={() => trocar(refAleatoria(tema))} />
        <Acao rotulo="⬇️ Galeria" onPress={salvar} />
        <Acao rotulo="📋 Copiar" onPress={copiar} />
      </View>

      <Text style={styles.rotuloModelos}>Estilo do card</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingHorizontal: 20, paddingVertical: 14 }}>
        {MODELOS.map((m, i) => (
          <TouchableOpacity key={m.nome} onPress={() => escolherModelo(i)} style={[styles.swatchBorda, idxModelo === i && { borderColor: cores.primaria }]}>
            <LinearGradient colors={m.cores} style={styles.swatch}>
              {m.foto && <Text style={{ fontSize: 18 }}>📷</Text>}
            </LinearGradient>
            {!podeModelo(i) && <Text style={styles.cadeado}>👑</Text>}
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Text style={styles.rotuloModelos}>Fonte</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingHorizontal: 20, paddingVertical: 12 }}>
        {FONTES.map((f) => {
          const ativa = fonte.id === f.id;
          return (
            <Pressionavel3D key={f.id} onPress={() => escolherFonte(f)} intensidade={1.5}
              style={[styles.fonteBotao, ativa && { borderColor: cores.primaria, backgroundColor: cores.destaque }]}>
              <Text style={[styles.fonteAmostra, { color: cores.texto, fontFamily: f.familia || 'serif' }, !f.familia && { fontWeight: '700' }]}>Aa</Text>
              <Text style={[styles.fonteNome, ativa && { color: cores.primaria }]}>{f.nome}{!podeFonte(f) ? ' 👑' : ''}</Text>
            </Pressionavel3D>
          );
        })}
      </ScrollView>

      <TouchableOpacity style={styles.explicar} onPress={() => perguntarIA(`Explique ${referenciaLegivel(ref)}: "${texto}". O que esse versículo ensina e como aplicar hoje?`)}>
        <Text style={styles.explicarTxt}>✨ Entender este versículo com o Assistente</Text>
      </TouchableOpacity>

      {modelo.foto && (
        <TouchableOpacity onPress={escolherFoto}><Text style={styles.link}>Trocar foto do fundo</Text></TouchableOpacity>
      )}
      {premium ? (
        <TouchableOpacity onPress={() => mudarPrefs({ marcaDagua: !prefs.marcaDagua })}>
          <Text style={styles.link}>{prefs.marcaDagua ? 'Tirar' : 'Mostrar'} o nome do app no card</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity style={styles.faixaPremium} onPress={() => abrirPremium('hoje')}>
          <Text style={styles.faixaPremiumTxt}>👑 Premium: todos os modelos e fontes, card sem marca e sem anúncios</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

function Acao({ rotulo, onPress }) {
  const cores = useCores();
  const styles = useEstilos(fazerEstilos);
  return (
    <Pressionavel3D externo={{ flex: 1 }} style={styles.acao} onPress={onPress} intensidade={1.5}>
      <Text style={styles.acaoTxt}>{rotulo}</Text>
    </Pressionavel3D>
  );
}

const fazerEstilos = (cores) => StyleSheet.create({
  tela: { paddingBottom: 40 },
  topo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 12 },
  data: { color: cores.suave, textTransform: 'capitalize', fontSize: 13 },
  titulo: { color: cores.texto, fontSize: 22, fontWeight: '800', marginTop: 2 },
  sequencia: { alignItems: 'center', backgroundColor: cores.superficie, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 6, boxShadow: '0px 4px 12px rgba(224,122,95,0.30)' },
  sequenciaNum: { fontWeight: '800', color: cores.texto, fontSize: 16 },
  sequenciaTxt: { color: cores.suave, fontSize: 11 },
  temas: { marginTop: 10, marginBottom: 8, flexGrow: 0, flexShrink: 0 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: cores.superficie, borderWidth: 1, borderColor: cores.borda },
  chipAtivo: { backgroundColor: cores.primaria, borderColor: cores.primaria, boxShadow: '0px 4px 10px rgba(139,94,52,0.35)' },
  chipTxt: { color: cores.texto, fontWeight: '600' },
  chipTxtAtivo: { color: '#fff' },
  fonteBotao: { width: 78, alignItems: 'center', paddingVertical: 8, borderRadius: 14, borderWidth: 2, borderColor: cores.borda, backgroundColor: cores.superficie },
  fonteAmostra: { fontSize: 24 },
  fonteNome: { fontSize: 11, fontWeight: '700', color: cores.suave, marginTop: 2 },
  swatchBorda: { borderWidth: 3, borderColor: 'transparent', borderRadius: 26 },
  swatch: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  cadeado: { position: 'absolute', right: -4, top: -6, fontSize: 14 },
  botaoPrincipal: { borderRadius: 18, overflow: 'hidden', boxShadow: '0px 8px 18px rgba(31,174,87,0.45)', borderBottomWidth: 4, borderBottomColor: '#14843f' },
  botaoGradiente: { paddingVertical: 16, alignItems: 'center' },
  dica: { color: cores.suave, fontSize: 11, marginTop: 10, marginBottom: 10 },
  rotuloModelos: { color: cores.suave, fontSize: 12, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1, marginLeft: 20, marginTop: 18 },
  botaoPrincipalTxt: { color: '#fff', fontSize: 17, fontWeight: '800' },
  acoes: { flexDirection: 'row', gap: 8, paddingHorizontal: 20, marginTop: 10 },
  acao: { backgroundColor: cores.superficie, borderRadius: 14, paddingVertical: 12, alignItems: 'center', boxShadow: '0px 4px 10px rgba(60,30,10,0.12)', borderBottomWidth: 3, borderBottomColor: cores.borda },
  acaoTxt: { color: cores.texto, fontWeight: '600', fontSize: 12 },
  explicar: { marginHorizontal: 20, marginTop: 10, borderWidth: 1, borderColor: cores.primaria, borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  explicarTxt: { color: cores.primaria, fontWeight: '700' },
  link: { textAlign: 'center', color: cores.primaria, marginTop: 14, fontWeight: '600' },
  faixaPremium: { marginHorizontal: 20, marginTop: 16, backgroundColor: '#2b2118', borderRadius: 14, padding: 14 },
  faixaPremiumTxt: { color: '#e9c46a', fontWeight: '700', textAlign: 'center' },
});
