# Riftbound Matchup Tracker

Deck builder + matchups (placar, plano, anotações, possíveis cartas [Hidden]) + exportação de PDF.

- Cartas e imagens: `https://api.rifthunt.com/bulk/cards` (sem chave, CORS liberado), cache de 24h no localStorage.
- Sem login: dados no localStorage do navegador (modo local).
- Com login (Google/Discord via Supabase): dados na nuvem, protegidos por RLS (cada usuário só acessa as próprias linhas).

## Rodar

```
npm install
cp .env.example .env.local   # preencha com a URL e a anon key do Supabase (opcional)
npm run dev
```

Sem `.env.local` o app roda só em modo local.

## Configurar o Supabase

1. Crie um projeto em supabase.com.
2. SQL Editor: rode `supabase/schema.sql` (tabelas, RLS, cotas, exclusão de conta).
3. Authentication > Providers: ative **Google** e **Discord** (client ID/secret de cada console).
   - Redirect URI nos consoles do Google/Discord: `https://SEU-PROJETO.supabase.co/auth/v1/callback`
4. Authentication > URL Configuration: Site URL = URL da Vercel; Redirect URLs = só a URL da Vercel e `http://localhost:5173`.
5. Authentication > Providers > Email: desative (só OAuth). Desative também "Allow new users to sign up" se for restringir a convidados.
6. Na Vercel, defina `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.

A anon key é pública por design. Nunca use a `service_role` key no front nem em variáveis `VITE_*`.

## Deploy (Vercel)

```
npm i -g vercel
vercel --prod
```

`vercel.json` já define CSP e demais headers de segurança. Se mudar o domínio do Supabase ou da API de cartas, ajuste a CSP.

## PDF

Aba Matchups > "Exportar PDF": uma matchup por página, só as que têm informação (placar, plano, anotações ou Hidden).

## Segurança

Feito no código:
- RLS forçada em `decks` e `matchups` (`user_id = auth.uid()`), sem acesso para `anon`; matchup só pode apontar para deck do próprio usuário; `user_id` não pode ser trocado em UPDATE.
- Checks de tamanho/formato no banco, cota por usuário (50 decks, 3000 matchups, 5 MB) e funções `SECURITY DEFINER` com `search_path` vazio e `EXECUTE` revogado de `anon`.
- Todo dado vindo de nuvem, importação JSON, importação de texto e cache é sanitizado (`src/validate.ts`): IDs, tamanhos, tipos, chaves proibidas. React escapa texto; não há `dangerouslySetInnerHTML`.
- Imagens/PDF só carregam de hosts permitidos; o app recusa iniciar o cloud se detectar `service_role`/`sb_secret_` no front.
- Headers em `vercel.json`: CSP restritiva (sem script inline), `frame-ancestors 'none'`, HSTS, `nosniff`, `no-referrer`.
- Exclusão de conta (`delete_my_account`) apaga o usuário e, por cascade, todos os dados.

A configurar manualmente:
- **CSP**: em `vercel.json`, troque `https://*.supabase.co` em `connect-src` pelo host exato do seu projeto (ex.: `https://abcd1234.supabase.co`).
- **Supabase > Auth**: Redirect URLs só com a URL de produção e `http://localhost:5173`; desative Email/senha e login anônimo; confirme que só Google e Discord estão ativos; se for só para convidados, desative novos cadastros.
- **Google/Discord**: Redirect URI apenas `https://SEU-PROJETO.supabase.co/auth/v1/callback`; Discord com escopos `identify email`.
- **Supabase > API**: não exponha o schema `auth`; mantenha "Enable RLS" ativo; considere ativar CAPTCHA/rate limits de Auth.
- **Vercel**: variáveis `VITE_*` só com URL e anon key. Nunca a `service_role`.

Riscos residuais conhecidos:
- O token de sessão do Supabase fica no `localStorage` (sem backend não há cookie HttpOnly). A defesa é a CSP + ausência de sinks de XSS.
- Duas abas editando o mesmo deck: vence a última a salvar.
