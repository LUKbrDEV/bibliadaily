import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressionavel3D } from './efeitos3d';
import { nomeLivro } from '../biblia';
import { CAPITULOS } from '../planos';

// Cor de cada grupo de livros, para a estante ficar organizada e bonita
const GRUPOS = [
  { nome: 'Pentateuco', cores: ['#9a6a3c', '#5e3b1c'], livros: ['GEN', 'EXO', 'LEV', 'NUM', 'DEU'] },
  { nome: 'Históricos', cores: ['#4a8c63', '#25543a'], livros: ['JOS', 'JDG', 'RUT', '1SA', '2SA', '1KI', '2KI', '1CH', '2CH', 'EZR', 'NEH', 'TOB', 'JDT', 'EST', '1MA', '2MA'] },
  { nome: 'Poéticos', cores: ['#8a5cb0', '#4e2d6d'], livros: ['JOB', 'PSA', 'PRO', 'ECC', 'SNG', 'WIS', 'SIR'] },
  { nome: 'Profetas maiores', cores: ['#cc6247', '#8a3020'], livros: ['ISA', 'JER', 'LAM', 'BAR', 'EZK', 'DAN'] },
  { nome: 'Profetas menores', cores: ['#d9973a', '#9a5e14'], livros: ['HOS', 'JOL', 'AMO', 'OBA', 'JON', 'MIC', 'NAM', 'HAB', 'ZEP', 'HAG', 'ZEC', 'MAL'] },
  { nome: 'Evangelhos', cores: ['#3a7cc0', '#1b4677'], livros: ['MAT', 'MRK', 'LUK', 'JHN'] },
  { nome: 'Atos', cores: ['#26a0a0', '#0f5c5c'], livros: ['ACT'] },
  { nome: 'Cartas', cores: ['#4f6f99', '#24384f'], livros: ['ROM', '1CO', '2CO', 'GAL', 'EPH', 'PHP', 'COL', '1TH', '2TH', '1TI', '2TI', 'TIT', 'PHM', 'HEB', 'JAS', '1PE', '2PE', '1JN', '2JN', '3JN', 'JUD'] },
  { nome: 'Profecia', cores: ['#3a2d22', '#120c08'], livros: ['REV'] },
];

export function grupoDoLivro(codigo) {
  return GRUPOS.find((g) => g.livros.includes(codigo)) || GRUPOS[0];
}

// Um livro da estante: lombada com faixas douradas, capa colorida e as folhas na lateral
export default function Livro3D({ codigo, onPress }) {
  const g = grupoDoLivro(codigo);
  return (
    <Pressionavel3D externo={styles.externo} style={styles.livro} onPress={onPress} intensidade={1.4}>
      <LinearGradient colors={[g.cores[1], g.cores[0], g.cores[1]]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.lombada}>
        <View style={styles.faixa} />
        <View style={[styles.faixa, { marginTop: 3 }]} />
        <View style={{ flex: 1 }} />
        <View style={styles.faixa} />
      </LinearGradient>
      <LinearGradient colors={g.cores} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.capa}>
        <Text style={styles.nome} numberOfLines={2} adjustsFontSizeToFit>{nomeLivro(codigo)}</Text>
        <Text style={styles.caps}>{CAPITULOS[codigo] || ''} cap.</Text>
        <View style={styles.brilho} />
      </LinearGradient>
      <LinearGradient colors={['#fffaf0', '#e8dcc4', '#fffaf0', '#dccfb4']} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} style={styles.folhas} />
    </Pressionavel3D>
  );
}

const styles = StyleSheet.create({
  externo: { width: '31%' },
  livro: {
    height: 78, flexDirection: 'row', borderRadius: 6, borderTopRightRadius: 10, borderBottomRightRadius: 10,
    overflow: 'hidden', boxShadow: '2px 6px 10px rgba(40,20,5,0.28)', backgroundColor: '#fff',
  },
  lombada: { width: 11, paddingVertical: 8, alignItems: 'center' },
  faixa: { width: 11, height: 2, backgroundColor: '#e9c46a', opacity: 0.85 },
  capa: { flex: 1, padding: 8, justifyContent: 'space-between' },
  nome: { color: '#fff', fontWeight: '800', fontSize: 13, fontFamily: 'serif', textShadowColor: 'rgba(0,0,0,0.35)', textShadowRadius: 3, textShadowOffset: { width: 0, height: 1 } },
  caps: { color: 'rgba(255,255,255,0.75)', fontSize: 10, fontWeight: '700' },
  brilho: { position: 'absolute', top: 0, left: 0, right: 0, height: '45%', backgroundColor: 'rgba(255,255,255,0.10)' },
  folhas: { width: 5 },
});
