import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert, Linking } from 'react-native';
import { listarVersoes } from '../biblia';
import { useApp } from '../contexto';
import { MODO_SIMULADO, desativarSimulado, restaurar } from '../premium';
import { NOME_APP, URL_PRIVACIDADE, URL_TERMOS } from '../config';
import { cores, useCores, useEstilos } from '../tema';

const HORAS = [null, 5, 6, 7, 8, 9, 12];
const HORAS_NOITE = [null, 20, 21, 22, 23];
const VELOCIDADES = [[0.8, 'Devagar'], [1, 'Normal'], [1.2, 'Rápida']];

export default function Ajustes() {
  const cores = useCores();
  const styles = useEstilos(fazerEstilos);
  const { prefs, mudarPrefs, premium, setPremium, abrirPremium } = useApp();

  function mudarNoite(h) {
    if (!premium && h !== null) return abrirPremium('noite');
    mudarPrefs({ horaNoite: h });
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 50 }}>
      <Text style={styles.titulo}>Ajustes</Text>

      <TouchableOpacity style={styles.premium} onPress={() => abrirPremium('ajustes')}>
        <Text style={styles.premiumTitulo}>{premium ? '👑 Premium ativo' : '👑 Seja Premium'}</Text>
        <Text style={styles.premiumTxt}>{premium ? 'Obrigado por apoiar o app!' : 'Sem anúncios, todos os modelos e planos.'}</Text>
      </TouchableOpacity>

      <Text style={styles.secao}>Tradição</Text>
      <View style={styles.linha}>
        <Opcao ativo={prefs.tradicao === 'evangelica'} rotulo="Evangélica (66 livros)" onPress={() => mudarPrefs({ tradicao: 'evangelica' })} />
        <Opcao ativo={prefs.tradicao === 'catolica'} rotulo="Católica (73 livros)" onPress={() => mudarPrefs({ tradicao: 'catolica' })} />
      </View>

      <Text style={styles.secao}>Versão da Bíblia</Text>
      {listarVersoes().map((v) => (
        <TouchableOpacity key={v.id} style={[styles.item, prefs.versao === v.id && styles.ativo]} onPress={() => mudarPrefs({ versao: v.id })}>
          <Text style={[styles.itemTxt, prefs.versao === v.id && { color: '#fff' }]}>{v.sigla} — {v.nome}</Text>
        </TouchableOpacity>
      ))}

      <Text style={styles.secao}>Lembrete da manhã</Text>
      <View style={[styles.linha, { flexWrap: 'wrap' }]}>
        {HORAS.map((h) => (
          <Opcao key={String(h)} ativo={prefs.horaLembrete === h} rotulo={h === null ? 'Desligado' : `${h}h`} onPress={() => mudarPrefs({ horaLembrete: h })} />
        ))}
      </View>

      <Text style={styles.secao}>Lembrete da noite {premium ? '' : '👑'}</Text>
      <View style={[styles.linha, { flexWrap: 'wrap' }]}>
        {HORAS_NOITE.map((h) => (
          <Opcao key={String(h)} ativo={premium && prefs.horaNoite === h || (!premium && h === null)} rotulo={h === null ? 'Desligado' : `${h}h`} onPress={() => mudarNoite(h)} />
        ))}
      </View>

      <Text style={styles.secao}>Aparência</Text>
      <View style={[styles.linha, { flexWrap: 'wrap' }]}>
        <Opcao ativo={(prefs.tema || 'auto') === 'auto'} rotulo="📱 Automático" onPress={() => mudarPrefs({ tema: 'auto' })} />
        <Opcao ativo={prefs.tema === 'claro'} rotulo="☀️ Claro" onPress={() => mudarPrefs({ tema: 'claro' })} />
        <Opcao ativo={prefs.tema === 'escuro'} rotulo="🌙 Escuro" onPress={() => mudarPrefs({ tema: 'escuro' })} />
      </View>

      <Text style={styles.secao}>Efeitos 3D</Text>
      <View style={styles.linha}>
        <Opcao ativo={prefs.efeito3d !== false} rotulo="✨ Ligados" onPress={() => mudarPrefs({ efeito3d: true })} />
        <Opcao ativo={prefs.efeito3d === false} rotulo="Desligados" onPress={() => mudarPrefs({ efeito3d: false })} />
      </View>

      <Text style={styles.secao}>Velocidade do áudio</Text>
      <View style={styles.linha}>
        {VELOCIDADES.map(([v, r]) => (
          <Opcao key={v} ativo={prefs.velocidadeVoz === v} rotulo={r} onPress={() => mudarPrefs({ velocidadeVoz: v })} />
        ))}
      </View>

      <Text style={styles.secao}>Compras</Text>
      <TouchableOpacity style={styles.item} onPress={async () => {
        const ok = await restaurar();
        if (ok) setPremium(true);
        Alert.alert(ok ? 'Premium ativo' : 'Nada encontrado', ok ? 'Sua compra foi restaurada.' : 'Nenhuma assinatura ativa nesta conta.');
      }}>
        <Text style={styles.itemTxt}>Restaurar compras</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.item} onPress={() => Linking.openURL('https://play.google.com/store/account/subscriptions')}>
        <Text style={styles.itemTxt}>Gerenciar assinatura no Google Play</Text>
      </TouchableOpacity>
      {MODO_SIMULADO && premium && (
        <TouchableOpacity style={styles.item} onPress={async () => { await desativarSimulado(); setPremium(false); }}>
          <Text style={[styles.itemTxt, { color: '#c0392b' }]}>[Teste] Desativar Premium simulado</Text>
        </TouchableOpacity>
      )}

      <Text style={styles.secao}>Créditos das versões</Text>
      {listarVersoes().map((v) => <Text key={v.id} style={styles.credito}>{v.credito}</Text>)}

      <View style={styles.links}>
        <Text style={styles.link} onPress={() => Linking.openURL(URL_TERMOS)}>Termos de uso</Text>
        <Text style={styles.link} onPress={() => Linking.openURL(URL_PRIVACIDADE)}>Privacidade</Text>
      </View>
      <Text style={styles.rodape}>{NOME_APP} · Feito por LukDev</Text>
    </ScrollView>
  );
}

function Opcao({ ativo, rotulo, onPress }) {
  const cores = useCores();
  const styles = useEstilos(fazerEstilos);
  return (
    <TouchableOpacity onPress={onPress} style={[styles.opcao, ativo && styles.ativo]}>
      <Text style={[styles.itemTxt, ativo && { color: '#fff' }]}>{rotulo}</Text>
    </TouchableOpacity>
  );
}

const fazerEstilos = (cores) => StyleSheet.create({
  titulo: { fontSize: 24, fontWeight: '800', color: cores.texto },
  premium: { backgroundColor: '#2b2118', borderRadius: 16, padding: 16, marginTop: 14 },
  premiumTitulo: { color: '#e9c46a', fontWeight: '900', fontSize: 17 },
  premiumTxt: { color: '#d9cbb5', marginTop: 4 },
  secao: { fontSize: 13, fontWeight: '800', color: cores.suave, textTransform: 'uppercase', letterSpacing: 1, marginTop: 24, marginBottom: 10 },
  linha: { flexDirection: 'row', gap: 8 },
  opcao: { backgroundColor: cores.cartao, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10 },
  item: { backgroundColor: cores.cartao, borderRadius: 12, padding: 14, marginBottom: 8 },
  ativo: { backgroundColor: cores.primaria },
  itemTxt: { color: cores.texto, fontWeight: '600' },
  credito: { color: cores.suave, fontSize: 12, lineHeight: 18, marginBottom: 10 },
  links: { flexDirection: 'row', justifyContent: 'center', gap: 20, marginTop: 20 },
  link: { color: cores.suave, fontSize: 12, textDecorationLine: 'underline' },
  rodape: { textAlign: 'center', color: cores.suave, fontSize: 11, marginTop: 16 },
});
