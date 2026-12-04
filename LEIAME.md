# BibliaDaily: versão 1.0

## O que tem nesta versão

| Área | Grátis | Premium 👑 |
|---|---|---|
| Card do dia + temas + postar no status | ✅ | ✅ |
| Modelos de card | 6 | Todos (13), incluindo o de foto. Também dá para liberar um modelo por 24 h assistindo a um anúncio |
| Nome do app no card | Sempre aparece | Pode tirar |
| Bíblia (versões livres, busca, áudio, tamanho da letra) | ✅ | ✅ |
| Marca-texto | Amarelo | 6 cores |
| Planos de leitura | Salmos 30 dias, Provérbios 31 dias | + Evangelhos 40 dias, NT 90 dias, Bíblia em 1 ano |
| Lembrete da manhã (com o versículo do dia no texto) | ✅ | ✅ |
| Lembrete da noite | – | ✅ |
| Assistente de IA ✨ | 5 perguntas/dia | Até 100/dia |
| Anúncios | Banner na leitura + intersticial (no máx. a cada 3 ações e 3 min) | Nenhum |

Telas: **Boas-vindas**, **Assistente**, (tradição + horário do lembrete), **Hoje**, **Bíblia**, **Planos**, **Salvos** (favoritos e marcados), **Ajustes** e **Premium** (tela de assinatura).

---

## 1. Atualizar o projeto que você já tem rodando

1. Extraia o zip **por cima** da pasta `biblia-app` e aceite substituir os arquivos.
   O zip **não** traz `assets/biblias`, então as Bíblias que você já baixou continuam lá.
2. Apague o arquivo antigo `src/telas/Favoritos.js`, se ele ainda existir.
3. Instale as bibliotecas novas:
   ```
   npx expo install expo-speech expo-constants expo-dev-client react-native-purchases react-native-google-mobile-ads
   ```

### Atualização: interface 3D
O card do dia inclina com o movimento do celular, e isso usa o sensor de movimento. Instale uma vez:
```
npx expo install expo-sensors expo-build-properties expo-font @expo-google-fonts/playfair-display @expo-google-fonts/montserrat @expo-google-fonts/lora @expo-google-fonts/cinzel @expo-google-fonts/dancing-script
```
Aparência (claro, escuro ou automático) e a fonte do card ficam em Ajustes e na tela Hoje.
Os efeitos podem ser desligados em Ajustes › Efeitos 3D. Eles também se desligam sozinhos se o celular estiver com "Reduzir movimento" ativado.

## 2. Testar no Expo Go (rápido)
```
npx expo start --go -c
```
(Com o `expo-dev-client` instalado, o `--go` é necessário para abrir no Expo Go.)
No Expo Go, as **compras ficam simuladas** (o app pergunta "Ativar Premium?") e os **anúncios não aparecem**. Dá para testar todas as telas e fluxos.
Para voltar a ver o app como usuário grátis: Ajustes › "[Teste] Desativar Premium simulado".

## 3. Testar com anúncios e pagamento de verdade (build de desenvolvimento)
Anúncios e pagamentos usam código nativo, que o Expo Go não tem. Por isso é preciso gerar o seu próprio APK:
```
npm install -g eas-cli
eas login
eas init
eas build -p android --profile development
```
Quando o build terminar, baixe o APK pelo link, instale no celular e rode:
```
npx expo start --dev-client
```
Os anúncios aparecem como **anúncios de teste do Google** enquanto `ADMOB_PRODUCAO = false`.

## 4. Antes de publicar na Play Store

### AdMob
1. Crie o app em admob.google.com e três blocos de anúncio: Banner, Intersticial e Premiado.
2. Coloque os IDs dos blocos em `src/config.js` (objeto `ADMOB`) e mude `ADMOB_PRODUCAO` para `true`.
3. Em `app.json`, troque o `androidAppId` (aquele com `~`) pelo ID do seu app no AdMob.

### Pagamentos (Google Play + RevenueCat)
1. No **Play Console**, crie o app com o pacote `com.lukdev.bibliadaily` e suba um build de produção na faixa **Teste interno**:
   `eas build -p android --profile production`
2. Em **Monetizar › Produtos**, crie:
   - Assinaturas: `bibliadaily_mensal` (R$ 9,90) e `bibliadaily_anual` (R$ 49,90)
   - Produto no app: `bibliadaily_vitalicio` (R$ 99,90)
3. No **RevenueCat** (app.revenuecat.com):
   - Crie o projeto, adicione o app Android e conecte a conta de serviço do Google Play (o RevenueCat tem um passo a passo).
   - Importe os 3 produtos.
   - Crie o **Entitlement** `premium` e ligue os 3 produtos a ele.
   - Em **Offerings › default**, crie os pacotes Monthly, Annual e Lifetime.
   - Copie a chave pública do Android (começa com `goog_`) para `REVENUECAT_ANDROID_KEY` em `src/config.js`.
4. Em **Configurações › Teste de licença** do Play Console, adicione o seu e-mail para comprar sem ser cobrado.

### Obrigatório na loja
- **Política de privacidade** publicada, porque o app usa anúncios e compras. Coloque o link em `URL_PRIVACIDADE` e `URL_TERMOS` (`src/config.js`) e na ficha da Play Store.
- Formulário de **Segurança dos dados**: declare o ID de publicidade (AdMob) e as compras.
- Contas pessoais novas precisam de um **teste fechado** com testadores antes de liberar a produção.

## 5. Assistente de IA (Supabase + Gemini)

O app conversa com uma **Edge Function do Supabase**, e é ela que chama a IA. Por enquanto a IA é o **Gemini** (modelo `gemini-3.5-flash-lite`).
**A chave da IA nunca vai dentro do app**: se fosse, qualquer pessoa poderia extrair a chave do APK e usar por sua conta.

1. Crie um projeto em supabase.com (pode ser um projeto só para o BibliaDaily).
2. **SQL Editor**: cole e rode o arquivo `supabase/migrations/20261203000000_assistente.sql`.
3. Pegue a chave do Gemini em aistudio.google.com › Get API key. Pode ser a mesma que você já usa.
4. Na pasta do projeto:
   ```
   npx supabase login
   npx supabase link --project-ref SEU_PROJECT_REF
   npx supabase secrets set GEMINI_API_KEY=sua-chave
   npx supabase functions deploy assistente
   ```
   Se o deploy pedir Docker, rode: `npx supabase functions deploy assistente --use-api`
5. Em `src/config.js`, preencha `SUPABASE_URL` e `SUPABASE_ANON_KEY` (Supabase › Project Settings › API).
6. **Premium ilimitado de verdade:** quando o RevenueCat estiver configurado, rode também
   `npx supabase secrets set REVENUECAT_SECRET_KEY=sk_...` (chave **secreta** do RevenueCat).
   Assim o servidor confere quem é Premium. Sem essa chave, todo mundo cai no limite grátis.

**Trocar de modelo ou de IA** (sem publicar o app de novo):
- Outro modelo do Gemini: `npx supabase secrets set IA_MODELO=gemini-3.6-flash`
- Passar para o Claude: `npx supabase secrets set IA_PROVEDOR=claude ANTHROPIC_API_KEY=sk-ant-...`
  (e `npx supabase secrets unset IA_MODELO`, se tiver definido um modelo do Gemini)

Limites (dá para mudar sem publicar o app de novo):
`npx supabase secrets set IA_LIMITE_GRATIS=5 IA_LIMITE_PREMIUM=100`

O assistente funciona até no Expo Go. Lá todo mundo conta como grátis, porque o Premium é simulado.
As respostas denunciadas pelos usuários ficam na tabela `ia_denuncias`. A Play Store exige essa opção em apps com IA.

## Ajustes rápidos
- Preços que aparecem antes da loja responder e quantos modelos são grátis: `src/config.js`
- Modelos de card: `src/modelos.js`
- Versículos de cada tema: `src/versiculos.js`
- Planos de leitura: `src/planos.js`
