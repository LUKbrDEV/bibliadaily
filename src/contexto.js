import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Alert } from 'react-native';
import * as S from './armazenamento';
import { listarVersoes } from './biblia';
import { agendarLembretes, aoTocarNotificacao } from './notificacoes';
import { iniciarPagamentos } from './premium';
import { iniciarAnuncios, mostrarRecompensado, ANUNCIOS_DISPONIVEIS } from './anuncios';

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

export function AppProvider({ children }) {
  const [carregado, setCarregado] = useState(false);
  const [prefs, setPrefs] = useState(S.PREFS_PADRAO);
  const [favoritos, setFavoritos] = useState([]);
  const [marcacoes, setMarcacoes] = useState({});
  const [planos, setPlanos] = useState({});
  const [desbloqueios, setDesbloqueios] = useState({});
  const [sequencia, setSequencia] = useState(1);
  const [premium, setPremium] = useState(false);

  const [aba, setAba] = useState('hoje');
  const [refCard, setRefCard] = useState(null);
  const [destinoLeitura, setDestinoLeitura] = useState(null);
  const [paywall, setPaywall] = useState(null); // null | { motivo }
  const [conversa, setConversa] = useState([]); // chat do assistente
  const [perguntaPendente, setPerguntaPendente] = useState(null);

  // ---------- carregamento inicial ----------
  useEffect(() => {
    (async () => {
      const p = await S.lerPrefs();
      const versoes = listarVersoes();
      if (versoes.length && !versoes.some((v) => v.id === p.versao)) p.versao = versoes[0].id;
      setPrefs(p);
      setFavoritos(await S.lerFavoritos());
      setMarcacoes(await S.lerMarcacoes());
      setPlanos(await S.lerPlanos());
      setDesbloqueios(await S.lerDesbloqueios());
      setSequencia(await S.atualizarSequencia());
      setCarregado(true);
      iniciarPagamentos(setPremium);
      iniciarAnuncios();
    })();
    return aoTocarNotificacao((dados) => {
      setAba(dados.aba || 'hoje');
      if (dados.ref) setRefCard(dados.ref);
    });
  }, []);

  // ---------- reagenda lembretes quando algo relevante muda ----------
  useEffect(() => {
    if (!carregado || !prefs.boasVindasFeitas) return;
    agendarLembretes({
      horaManha: prefs.horaLembrete,
      horaNoite: premium ? prefs.horaNoite : null,
      versao: prefs.versao,
    });
  }, [carregado, prefs.boasVindasFeitas, prefs.horaLembrete, prefs.horaNoite, prefs.versao, premium]);

  // ---------- ações ----------
  const mudarPrefs = useCallback((m) => {
    setPrefs((a) => { const n = { ...a, ...m }; S.salvarPrefs(n); return n; });
  }, []);

  const alternarFavorito = useCallback((ref) => {
    setFavoritos((a) => {
      const n = a.includes(ref) ? a.filter((r) => r !== ref) : [...a, ref];
      S.salvarFavoritos(n);
      return n;
    });
  }, []);

  const marcar = useCallback((ref, cor) => {
    setMarcacoes((a) => {
      const n = { ...a };
      if (cor) n[ref] = cor; else delete n[ref];
      S.salvarMarcacoes(n);
      return n;
    });
  }, []);

  const iniciarPlano = useCallback((id) => {
    setPlanos((a) => { const n = { ...a, [id]: { inicio: Date.now(), feitos: [] } }; S.salvarPlanos(n); return n; });
  }, []);

  const alternarDiaPlano = useCallback((id, dia) => {
    setPlanos((a) => {
      const p = a[id]; if (!p) return a;
      const feitos = p.feitos.includes(dia) ? p.feitos.filter((d) => d !== dia) : [...p.feitos, dia];
      const n = { ...a, [id]: { ...p, feitos } };
      S.salvarPlanos(n);
      return n;
    });
  }, []);

  const sairDoPlano = useCallback((id) => {
    setPlanos((a) => { const n = { ...a }; delete n[id]; S.salvarPlanos(n); return n; });
  }, []);

  const desbloqueado = useCallback((chave) => premium || (desbloqueios[chave] || 0) > Date.now(), [premium, desbloqueios]);

  // Assistir anúncio para liberar um recurso Premium por 24 h
  const desbloquearComAnuncio = useCallback(async (chave) => {
    if (!ANUNCIOS_DISPONIVEIS) {
      Alert.alert('Indisponível no teste', 'Anúncios só funcionam no app instalado (build), não no Expo Go.');
      return false;
    }
    const ok = await mostrarRecompensado();
    if (ok) {
      setDesbloqueios((a) => { const n = { ...a, [chave]: Date.now() + 24 * 3600 * 1000 }; S.salvarDesbloqueios(n); return n; });
      Alert.alert('Liberado! 🎉', 'Você pode usar por 24 horas.');
    }
    return ok;
  }, []);

  const abrirCard = useCallback((ref) => { setRefCard(ref); setAba('hoje'); }, []);
  const irParaLeitura = useCallback((livro, cap) => { setDestinoLeitura({ livro, cap, t: Date.now() }); setAba('biblia'); }, []);
  const abrirPremium = useCallback((motivo) => setPaywall({ motivo }), []);
  const perguntarIA = useCallback((texto) => { setPerguntaPendente(texto); setAba('assistente'); }, []);

  const valor = useMemo(() => ({
    carregado, prefs, mudarPrefs, favoritos, alternarFavorito, marcacoes, marcar,
    planos, iniciarPlano, alternarDiaPlano, sairDoPlano,
    premium, setPremium, desbloqueado, desbloquearComAnuncio,
    aba, setAba, refCard, setRefCard, abrirCard, destinoLeitura, setDestinoLeitura, irParaLeitura,
    paywall, abrirPremium, fecharPremium: () => setPaywall(null), sequencia,
    conversa, setConversa, perguntaPendente, setPerguntaPendente, perguntarIA,
  }), [carregado, prefs, favoritos, marcacoes, planos, premium, desbloqueado, aba, refCard, destinoLeitura, paywall, sequencia,
    conversa, perguntaPendente, perguntarIA,
    mudarPrefs, alternarFavorito, marcar, iniciarPlano, alternarDiaPlano, sairDoPlano, desbloquearComAnuncio, abrirCard, irParaLeitura, abrirPremium]);

  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}
