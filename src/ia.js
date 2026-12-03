// Cliente do Assistente: conversa com a Edge Function "assistente" no Supabase.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config';
import { idRevenueCat } from './premium';

export const IA_CONFIGURADA = !SUPABASE_URL.includes('SEU-PROJETO') && !SUPABASE_ANON_KEY.includes('COLOQUE');

async function idUsuario() {
  let id = await AsyncStorage.getItem('idUsuario');
  if (!id) {
    id = 'u_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
    await AsyncStorage.setItem('idUsuario', id);
  }
  return id;
}

async function chamar(corpo) {
  const r = await fetch(`${SUPABASE_URL}/functions/v1/assistente`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      apikey: SUPABASE_ANON_KEY,
    },
    body: JSON.stringify({ ...corpo, usuario: await idUsuario(), rcUserId: await idRevenueCat() }),
  });
  let dados = {};
  try { dados = await r.json(); } catch {}
  return { status: r.status, ...dados };
}

// mensagens: [{ papel: 'usuario' | 'assistente', texto }]
// Retorna { resposta, refs, restantes } | { limite: true } | { erro }
export async function perguntar(mensagens, { tradicao, versiculoDoDia }) {
  if (!IA_CONFIGURADA) return { erro: 'O assistente ainda não foi configurado (veja o LEIAME, parte "Assistente de IA").' };
  try {
    return await chamar({
      mensagens: mensagens.map(({ papel, texto }) => ({ papel, texto })),
      tradicao,
      versiculoDoDia,
    });
  } catch {
    return { erro: 'Sem conexão. Verifique sua internet e tente de novo.' };
  }
}

export async function denunciar({ pergunta, resposta, motivo }) {
  if (!IA_CONFIGURADA) return;
  try { await chamar({ acao: 'denunciar', pergunta, resposta, motivo }); } catch {}
}
