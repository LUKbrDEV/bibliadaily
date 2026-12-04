import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { textoRef, referenciaLegivel, listarVersoes, lerRef } from '../biblia';
import { useApp } from '../contexto';
import { cores, useCores, useEstilos } from '../tema';

function texto(versao, ref) {
  return textoRef(versao, ref) || listarVersoes().map((v) => textoRef(v.id, ref)).find(Boolean) || '';
}

export default function Salvos() {
  const cores = useCores();
  const styles = useEstilos(fazerEstilos);
  const { prefs, favoritos, alternarFavorito, abrirCard, marcacoes, marcar, irParaLeitura } = useApp();
  const [aba, setAba] = useState('favoritos');

  const lista = aba === 'favoritos'
    ? [...favoritos].reverse().map((ref) => ({ ref }))
    : Object.entries(marcacoes).map(([ref, cor]) => ({ ref, cor }));

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.topo}>
        <Text style={styles.titulo}>Salvos</Text>
        <View style={styles.seletor}>
          {[['favoritos', `❤️ Favoritos (${favoritos.length})`], ['marcados', `🖍️ Marcados (${Object.keys(marcacoes).length})`]].map(([id, rot]) => (
            <TouchableOpacity key={id} style={[styles.opcao, aba === id && styles.opcaoAtiva]} onPress={() => setAba(id)}>
              <Text style={[styles.opcaoTxt, aba === id && { color: '#fff' }]}>{rot}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {!lista.length ? (
        <View style={styles.vazio}>
          <Text style={{ fontSize: 40 }}>{aba === 'favoritos' ? '🤍' : '🖍️'}</Text>
          <Text style={styles.vazioTxt}>
            {aba === 'favoritos'
              ? 'Toque em "Salvar" no card do dia ou em um versículo da Bíblia.'
              : 'Na leitura da Bíblia, toque em um versículo e escolha uma cor.'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={lista}
          keyExtractor={(i) => i.ref}
          contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
          renderItem={({ item }) => (
            <View style={[styles.cartao, item.cor && { borderLeftWidth: 6, borderLeftColor: item.cor }]}>
              <Text style={styles.ref}>{referenciaLegivel(item.ref)}</Text>
              <Text style={styles.txt}>{texto(prefs.versao, item.ref)}</Text>
              <View style={styles.linha}>
                <TouchableOpacity onPress={() => abrirCard(item.ref)}><Text style={styles.link}>🖼️ Fazer card</Text></TouchableOpacity>
                <TouchableOpacity onPress={() => { const r = lerRef(item.ref); irParaLeitura(r.livro, r.cap); }}><Text style={styles.link}>📖 Abrir</Text></TouchableOpacity>
                <TouchableOpacity onPress={() => (aba === 'favoritos' ? alternarFavorito(item.ref) : marcar(item.ref, null))}>
                  <Text style={[styles.link, { color: '#c0392b' }]}>Remover</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}

const fazerEstilos = (cores) => StyleSheet.create({
  topo: { padding: 16, paddingBottom: 0 },
  titulo: { fontSize: 24, fontWeight: '800', color: cores.texto },
  seletor: { flexDirection: 'row', gap: 8, marginTop: 12 },
  opcao: { backgroundColor: cores.cartao, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8 },
  opcaoAtiva: { backgroundColor: cores.primaria },
  opcaoTxt: { color: cores.texto, fontWeight: '700', fontSize: 13 },
  vazio: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30 },
  vazioTxt: { color: cores.suave, textAlign: 'center', marginTop: 8 },
  cartao: { backgroundColor: cores.superficie, borderRadius: 14, padding: 14, marginTop: 10, borderWidth: 1, borderColor: cores.borda },
  ref: { fontWeight: '800', color: cores.primaria },
  txt: { color: cores.texto, marginTop: 6, lineHeight: 21, fontFamily: 'serif' },
  linha: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  link: { color: cores.primaria, fontWeight: '700' },
});
