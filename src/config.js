// ====== Configurações do BibliaDaily ======
export const NOME_APP = 'BibliaDaily';

// RevenueCat (pagamentos dentro do app). Pegue a chave em app.revenuecat.com
// > seu projeto > API keys > "Public app-specific API key" do app Android (começa com goog_)
export const REVENUECAT_ANDROID_KEY = 'goog_COLOQUE_SUA_CHAVE_AQUI';
export const ENTITLEMENT_PREMIUM = 'premium';

// AdMob: IDs dos blocos de anúncio (admob.google.com). Enquanto estiver testando, o app usa os IDs de teste do Google.
export const ADMOB = {
  banner: 'ca-app-pub-XXXXXXXXXXXXXXXX/BANNER',
  intersticial: 'ca-app-pub-XXXXXXXXXXXXXXXX/INTERSTICIAL',
  recompensado: 'ca-app-pub-XXXXXXXXXXXXXXXX/RECOMPENSADO',
};
// Use true só depois de trocar os IDs acima pelos seus IDs reais
export const ADMOB_PRODUCAO = false;

// Links obrigatórios na tela de assinatura (Google Play exige)
export const URL_PRIVACIDADE = 'https://lukdev.com.br/bibliadaily/privacidade';
export const URL_TERMOS = 'https://lukdev.com.br/bibliadaily/termos';

// Preços mostrados se a loja ainda não respondeu (os reais vêm do Google Play)
export const PRECOS_RESERVA = { mensal: 'R$ 9,90', anual: 'R$ 49,90', vitalicio: 'R$ 99,90' };

// Quantos modelos de card são grátis (os primeiros da lista)
export const MODELOS_GRATIS = 6;

// Assistente de IA (Supabase Edge Function "assistente")
// Supabase > Project Settings > API: "Project URL" e a chave "anon public"
export const SUPABASE_URL = 'https://SEU-PROJETO.supabase.co';
export const SUPABASE_ANON_KEY = 'COLOQUE_A_ANON_KEY_AQUI';
export const IA_PERGUNTAS_GRATIS = 5; // só para mostrar no app; o limite real fica no servidor
