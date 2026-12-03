import React from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { textoRef, referenciaLegivel, listarVersoes } from '../biblia';
import { cores } from '../tema';

function texto(versao, ref) {
  return textoRef(versao, ref) || listarVersoes().map((v) => textoRef(v.id, ref)).find(Boolean) || '';
}

export default function Favoritos({ prefs, favoritos, alternarFavorito, abrirCard }) {
  if (!favoritos.length) {
    return (
      <View style={styles.vazio}>
        <Text style={{ fontSize: 40 }}>🤍</Text>
        <Text style={styles.vazioTitulo}>Nenhum versículo salvo ainda</Text>
        <Text style={styles.vazioTxt}>Toque em "Favoritar" no card do dia ou em qualquer versículo da Bíblia.</Text>
      </View>
    );
  }
  return (
    <FlatList
      data={[...favoritos].reverse()}
      keyExtractor={(r) => r}
      contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
      ListHeaderComponent={<Text style={styles.titulo}>Favoritos</Text>}
      renderItem={({ item }) => (
        <View style={styles.cartao}>
          <Text style={styles.ref}>{referenciaLegivel(item)}</Text>
          <Text style={styles.txt}>{texto(prefs.versao, item)}</Text>
          <View style={styles.linha}>
            <TouchableOpacity onPress={() => abrirCard(item)}><Text style={styles.link}>🖼️ Fazer card</Text></TouchableOpacity>
            <TouchableOpacity onPress={() => alternarFavorito(item)}><Text style={[styles.link, { color: '#c0392b' }]}>Remover</Text></TouchableOpacity>
          </View>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  vazio: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30 },
  vazioTitulo: { fontSize: 18, fontWeight: '800', color: cores.texto, marginTop: 10 },
  vazioTxt: { color: cores.suave, textAlign: 'center', marginTop: 6 },
  titulo: { fontSize: 24, fontWeight: '800', color: cores.texto, marginBottom: 8 },
  cartao: { backgroundColor: '#fff', borderRadius: 14, padding: 14, marginTop: 10, borderWidth: 1, borderColor: cores.borda },
  ref: { fontWeight: '800', color: cores.primaria },
  txt: { color: cores.texto, marginTop: 6, lineHeight: 21, fontFamily: 'serif' },
  linha: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  link: { color: cores.primaria, fontWeight: '700' },
});
