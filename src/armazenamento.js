import AsyncStorage from '@react-native-async-storage/async-storage';

export const PREFS_PADRAO = {
  boasVindasFeitas: false,
  tradicao: 'evangelica', // 'evangelica' | 'catolica'
  versao: 'blivre',
  modelo: 0,
  tamanhoLeitura: 18,
  horaLembrete: 7, // null = desligado
  horaNoite: null, // lembrete da noite (Premium)
  marcaDagua: true, // tirar a marca do card é Premium
  velocidadeVoz: 1,
  efeito3d: true, // card inclina com o movimento do celular
  fonteCard: 'padrao', // ver src/fontes.js
  tema: 'auto', // 'auto' | 'claro' | 'escuro'
};

async function ler(chave, padrao) {
  try {
    const s = await AsyncStorage.getItem(chave);
    return s ? JSON.parse(s) : padrao;
  } catch {
    return padrao;
  }
}

async function gravar(chave, valor) {
  try { await AsyncStorage.setItem(chave, JSON.stringify(valor)); } catch {}
}

export const lerPrefs = async () => ({ ...PREFS_PADRAO, ...(await ler('prefs', {})) });
export const salvarPrefs = (p) => gravar('prefs', p);
export const lerFavoritos = () => ler('favoritos', []);
export const salvarFavoritos = (l) => gravar('favoritos', l);
export const lerMarcacoes = () => ler('marcacoes', {}); // { "JHN 3:16": "#fde68a" }
export const salvarMarcacoes = (m) => gravar('marcacoes', m);
export const lerPlanos = () => ler('planos', {}); // { salmos30: { inicio, feitos: [0,1] } }
export const salvarPlanos = (p) => gravar('planos', p);
export const lerDesbloqueios = () => ler('desbloqueios', {}); // { modelo_7: timestampExpira }
export const salvarDesbloqueios = (d) => gravar('desbloqueios', d);

// Sequência de dias seguidos abrindo o app
export async function atualizarSequencia() {
  const hoje = new Date().toDateString();
  const ontem = new Date(Date.now() - 86400000).toDateString();
  const s = await ler('sequencia', {});
  if (s.ultimo === hoje) return s.dias || 1;
  const dias = s.ultimo === ontem ? (s.dias || 0) + 1 : 1;
  await gravar('sequencia', { ultimo: hoje, dias, recorde: Math.max(dias, s.recorde || 0) });
  return dias;
}
