// Edge Function "assistente" do BibliaDaily.
// Recebe a conversa do app, confere o limite diário e o Premium, chama o Claude e devolve a resposta.
// A chave da IA (Gemini ou Claude) fica SÓ aqui (secrets do Supabase), nunca dentro do app.
import { createClient } from 'jsr:@supabase/supabase-js@2';

// Provedor da IA: 'gemini' (padrão por enquanto) ou 'claude'
const PROVEDOR = (Deno.env.get('IA_PROVEDOR') ?? 'gemini').toLowerCase();
const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY') ?? '';
const ANTHROPIC_API_KEY = Deno.env.get('ANTHROPIC_API_KEY') ?? '';
const MODELO = Deno.env.get('IA_MODELO') ?? (PROVEDOR === 'claude' ? 'claude-haiku-5-5' : 'gemini-3.5-flash-lite');
const REVENUECAT_SECRET = Deno.env.get('REVENUECAT_SECRET_KEY') ?? ''; // opcional, mas recomendado
const LIMITE_GRATIS = Number(Deno.env.get('IA_LIMITE_GRATIS') ?? 5);
const LIMITE_PREMIUM = Number(Deno.env.get('IA_LIMITE_PREMIUM') ?? 100);

const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const LIVROS = 'GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH TOB JDT EST 1MA 2MA JOB PSA PRO ECC SNG WIS SIR ISA JER LAM BAR EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV';

function promptSistema(tradicao: string) {
  const trad = tradicao === 'catolica'
    ? 'A pessoa é CATÓLICA: respeite a doutrina e a tradição católicas e pode citar os livros deuterocanônicos.'
    : 'A pessoa é EVANGÉLICA: use os 66 livros do cânon protestante e respeite a tradição evangélica.';
  return `Você é o Assistente do BibliaDaily, um app cristão de Bíblia. Responda sempre em português do Brasil, com carinho, clareza e respeito.
${trad}

Como responder:
- Seja breve: no máximo 3 parágrafos curtos, ou uma lista curta. Linguagem simples, sem jargão.
- Escreva texto puro: NÃO use markdown (nada de asteriscos, # ou tabelas). Para listas, use "•" no começo da linha.
- Baseie-se na Bíblia. Cite as passagens pela referência (ex.: João 3:16). NUNCA invente versículos nem cite de memória um texto do qual não tenha certeza; prefira resumir com suas palavras e dar a referência.
- Em temas em que as tradições cristãs divergem, explique as visões com respeito, sem atacar nenhuma igreja.
- Você pode: explicar passagens e contexto histórico, sugerir versículos para um sentimento, escrever orações curtas, devocionais curtos e mensagens de bom dia, e indicar planos de leitura.
- Você não é pastor, padre, médico, psicólogo nem advogado. Para decisões sérias, incentive a procurar a liderança da igreja ou um profissional.
- Se a pessoa falar em se machucar, em suicídio ou em estar em perigo, acolha com carinho e diga para ligar agora para o CVV (188, 24 horas, gratuito) ou para o SAMU (192), e procurar alguém de confiança.
- Recuse com educação pedidos que não tenham relação com fé, Bíblia ou vida cristã (ex.: código, tarefas escolares de outras matérias), oferecendo ajuda no que é do app.

No FINAL de toda resposta, em uma linha separada, liste até 4 passagens relevantes neste formato exato, com os códigos de livro abaixo:
REFS: JHN 3:16; PSA 23:1-3
Códigos válidos: ${LIVROS}
Se não houver passagem relevante, escreva: REFS: nenhuma`;
}

function json(corpo: unknown, status = 200) {
  return new Response(JSON.stringify(corpo), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
}

async function ehPremium(rcUserId?: string) {
  if (!REVENUECAT_SECRET || !rcUserId) return false;
  try {
    const r = await fetch(`https://api.revenuecat.com/v1/subscribers/${encodeURIComponent(rcUserId)}`, {
      headers: { Authorization: `Bearer ${REVENUECAT_SECRET}` },
    });
    if (!r.ok) return false;
    const ent = (await r.json())?.subscriber?.entitlements?.premium;
    if (!ent) return false;
    return !ent.expires_date || new Date(ent.expires_date) > new Date();
  } catch {
    return false;
  }
}

function separarRefs(texto: string) {
  const m = texto.match(/\n?\s*\**REFS\**:?\**\s*(.*)\s*$/i);
  const resposta = (m ? texto.slice(0, m.index) : texto)
    .replace(/\*\*(.+?)\*\*/g, '$1') // tira negrito em markdown, se a IA usar
    .replace(/^#+\s*/gm, '')
    .trim();
  const validos = new Set(LIVROS.split(' '));
  const refs = (m?.[1] ?? '')
    .split(/[;,]/)
    .map((s) => s.trim().toUpperCase())
    .filter((s) => /^[0-9A-Z]{3} \d+:\d+(-\d+)?$/.test(s) && validos.has(s.slice(0, 3)))
    .slice(0, 4);
  return { resposta, refs };
}

type Msg = { role: 'user' | 'assistant'; content: string };

// Chama a IA escolhida e devolve só o texto da resposta
async function chamarIA(sistema: string, mensagens: Msg[]): Promise<string> {
  if (PROVEDOR === 'claude') {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model: MODELO, max_tokens: 700, system: sistema, messages: mensagens }),
    });
    if (!r.ok) throw new Error(`Claude ${r.status}: ${await r.text()}`);
    const d = await r.json();
    return (d.content ?? []).filter((b: any) => b.type === 'text').map((b: any) => b.text).join('\n');
  }

  // Gemini (generateContent)
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODELO}:generateContent`, {
    method: 'POST',
    headers: { 'x-goog-api-key': GEMINI_API_KEY, 'content-type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: sistema }] },
      contents: mensagens.map((m) => ({ role: m.role === 'user' ? 'user' : 'model', parts: [{ text: m.content }] })),
      generationConfig: { maxOutputTokens: 2048, temperature: 0.7 },
    }),
  });
  if (!r.ok) throw new Error(`Gemini ${r.status}: ${await r.text()}`);
  const d = await r.json();
  const texto = (d.candidates?.[0]?.content?.parts ?? [])
    .filter((p: any) => typeof p.text === 'string' && !p.thought)
    .map((p: any) => p.text).join('');
  if (!texto) throw new Error(`Gemini sem texto: ${JSON.stringify(d).slice(0, 500)}`);
  return texto;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ erro: 'Use POST' }, 405);

  let corpo: any;
  try { corpo = await req.json(); } catch { return json({ erro: 'JSON inválido' }, 400); }

  const usuario = String(corpo.usuario ?? '').slice(0, 80);
  if (!usuario) return json({ erro: 'usuário ausente' }, 400);

  // ---- Denúncia de resposta ----
  if (corpo.acao === 'denunciar') {
    await supabase.from('ia_denuncias').insert({
      usuario,
      pergunta: String(corpo.pergunta ?? '').slice(0, 2000),
      resposta: String(corpo.resposta ?? '').slice(0, 4000),
      motivo: String(corpo.motivo ?? '').slice(0, 300),
    });
    return json({ ok: true });
  }

  // ---- Pergunta ----
  const mensagens = Array.isArray(corpo.mensagens) ? corpo.mensagens.slice(-12) : [];
  const limpas = mensagens
    .filter((m: any) => (m?.papel === 'usuario' || m?.papel === 'assistente') && typeof m?.texto === 'string' && m.texto.trim())
    .map((m: any): Msg => ({ role: m.papel === 'usuario' ? 'user' : 'assistant', content: m.texto.slice(0, 1500) }));
  while (limpas.length && limpas[0].role !== 'user') limpas.shift();
  if (!limpas.length || limpas[limpas.length - 1].role !== 'user') return json({ erro: 'conversa inválida' }, 400);
  if (!(PROVEDOR === 'claude' ? ANTHROPIC_API_KEY : GEMINI_API_KEY)) return json({ erro: 'Assistente não configurado no servidor.' }, 500);

  const premium = await ehPremium(corpo.rcUserId);
  const limite = premium ? LIMITE_PREMIUM : LIMITE_GRATIS;

  const { data: restantes, error } = await supabase.rpc('ia_consumir', { p_usuario: usuario, p_limite: limite });
  if (error) return json({ erro: 'Falha ao verificar o limite.' }, 500);
  if (restantes === -1) return json({ limite: true, premium, mensagem: premium ? 'Você atingiu o limite de hoje.' : 'Suas perguntas grátis de hoje acabaram.' }, 429);

  const contextoExtra = corpo.versiculoDoDia ? `\n\nVersículo do dia mostrado no app hoje: ${String(corpo.versiculoDoDia).slice(0, 400)}` : '';

  try {
    const texto = await chamarIA(promptSistema(String(corpo.tradicao ?? 'evangelica')) + contextoExtra, limpas);
    const { resposta, refs } = separarRefs(texto);
    return json({ resposta, refs, restantes, premium });
  } catch (e) {
    console.error(e);
    // devolve a pergunta gasta, já que a resposta falhou
    await supabase.rpc('ia_devolver', { p_usuario: usuario }).then(() => {}, () => {});
    return json({ erro: 'O assistente está indisponível agora. Tente de novo em instantes.' }, 502);
  }
});
