import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert, BackHandler } from 'react-native';
import { useApp } from '../contexto';
import { PLANOS, diasDoPlano } from '../planos';
import { nomeLivro } from '../biblia';
import { cores, useCores, useEstilos } from '../tema';
import { Pressionavel3D } from '../componentes/efeitos3d';

function rotuloLeitura(caps) {
  // agrupa: "Salmos 1-5", "Mateus 28 · Marcos 1-2"
  const grupos = [];
  for (const c of caps) {
    const g = grupos[grupos.length - 1];
    if (g && g.livro === c.livro && g.fim === c.cap - 1) g.fim = c.cap;
    else grupos.push({ livro: c.livro, ini: c.cap, fim: c.cap });
  }
  return grupos.map((g) => `${nomeLivro(g.livro)} ${g.ini}${g.fim > g.ini ? '-' + g.fim : ''}`).join(' · ');
}

export default function Planos() {
  const cores = useCores();
  const styles = useEstilos(fazerEstilos);
  const { planos, iniciarPlano, alternarDiaPlano, sairDoPlano, prefs, premium, abrirPremium, irParaLeitura } = useApp();
  const [aberto, setAberto] = useState(null);

  React.useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (aberto) { setAberto(null); return true; }
      return false;
    });
    return () => sub.remove();
  }, [aberto]);

  const plano = PLANOS.find((p) => p.id === aberto);
  const dias = useMemo(() => (plano ? diasDoPlano(plano, prefs.tradicao) : []), [plano, prefs.tradicao]);

  function comecar(p) {
    if (p.premium && !premium) return abrirPremium('planos');
    iniciarPlano(p.id);
    setAberto(p.id);
  }

  if (plano && planos[plano.id]) {
    const prog = planos[plano.id];
    const pct = Math.round((prog.feitos.length / plano.dias) * 100);
    const proximo = dias.findIndex((_, i) => !prog.feitos.includes(i));
    return (
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 50 }}>
        <TouchableOpacity onPress={() => setAberto(null)}><Text style={styles.voltar}>‹ Planos</Text></TouchableOpacity>
        <Text style={styles.titulo}>{plano.emoji} {plano.nome}</Text>
        <View style={styles.barraFundo}><View style={[styles.barra, { width: `${pct}%` }]} /></View>
        <Text style={styles.suave}>{prog.feitos.length} de {plano.dias} dias · {pct}%</Text>

        {dias.map((caps, i) => {
          const feito = prog.feitos.includes(i);
          return (
            <View key={i} style={[styles.dia, i === proximo && styles.diaProximo]}>
              <TouchableOpacity onPress={() => alternarDiaPlano(plano.id, i)} style={[styles.check, feito && styles.checkFeito]}>
                {feito && <Text style={{ color: '#fff', fontWeight: '900' }}>✓</Text>}
              </TouchableOpacity>
              <TouchableOpacity style={{ flex: 1 }} onPress={() => caps[0] && irParaLeitura(caps[0].livro, caps[0].cap)}>
                <Text style={[styles.diaTitulo, feito && { opacity: 0.5 }]}>Dia {i + 1}</Text>
                <Text style={styles.diaLeitura}>{rotuloLeitura(caps)}</Text>
              </TouchableOpacity>
            </View>
          );
        })}

        <TouchableOpacity onPress={() => Alert.alert('Sair do plano?', 'Seu progresso será apagado.', [
          { text: 'Cancelar', style: 'cancel' },
          { text: 'Sair', style: 'destructive', onPress: () => { sairDoPlano(plano.id); setAberto(null); } },
        ])}>
          <Text style={[styles.voltar, { color: '#c0392b', textAlign: 'center', marginTop: 20 }]}>Sair do plano</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 50 }}>
      <Text style={styles.titulo}>Planos de leitura</Text>
      <Text style={styles.suave}>Toque em um dia para abrir a leitura. Marque ✓ quando terminar.</Text>
      {PLANOS.map((p) => {
        const prog = planos[p.id];
        const bloqueado = p.premium && !premium;
        return (
          <Pressionavel3D key={p.id} style={styles.cartao} onPress={() => (prog ? setAberto(p.id) : comecar(p))}>
            <Text style={{ fontSize: 30 }}>{p.emoji}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.cartaoTitulo}>{p.nome} {bloqueado ? '👑' : ''}</Text>
              <Text style={styles.suave}>{p.descricao}</Text>
              {prog && <Text style={styles.andamento}>Em andamento · {prog.feitos.length}/{p.dias} dias</Text>}
            </View>
            <Text style={styles.acao}>{prog ? 'Abrir' : 'Começar'}</Text>
          </Pressionavel3D>
        );
      })}
    </ScrollView>
  );
}

const fazerEstilos = (cores) => StyleSheet.create({
  titulo: { fontSize: 24, fontWeight: '800', color: cores.texto, marginBottom: 4 },
  suave: { color: cores.suave, fontSize: 13 },
  voltar: { color: cores.primaria, fontWeight: '700', fontSize: 15, paddingVertical: 6 },
  cartao: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: cores.superficie, borderRadius: 18, padding: 14, marginTop: 12, boxShadow: '0px 6px 16px rgba(60,30,10,0.12)', borderBottomWidth: 4, borderBottomColor: cores.borda },
  cartaoTitulo: { fontWeight: '800', color: cores.texto, fontSize: 15 },
  andamento: { color: cores.primaria, fontWeight: '700', fontSize: 12, marginTop: 4 },
  acao: { color: cores.primaria, fontWeight: '800' },
  barraFundo: { height: 8, backgroundColor: cores.cartao, borderRadius: 4, marginVertical: 10, overflow: 'hidden' },
  barra: { height: 8, backgroundColor: cores.primaria },
  dia: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: cores.borda },
  diaProximo: { backgroundColor: cores.destaque, borderRadius: 10, paddingHorizontal: 8 },
  check: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: cores.primaria, alignItems: 'center', justifyContent: 'center' },
  checkFeito: { backgroundColor: cores.primaria },
  diaTitulo: { fontWeight: '800', color: cores.texto },
  diaLeitura: { color: cores.suave, marginTop: 2 },
});
