# Supabase & MCP — Guia interno

Este diretório não é exibido para os usuários do aplicativo.

## Variáveis de ambiente
Defina no `.env` (local) e nas Environment Variables da Vercel:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_ADMIN_PATH` (opcional; rota privada de login/admin, padrão `/acesso-gestao-gln`)

Para usar o servidor MCP configurado em `.mcp.json`:
- `SUPABASE_ACCESS_TOKEN`

## Aplicação do schema
Execute `supabase/migrations/001_initial_schema.sql` usando:
- Supabase MCP (`apply_migration` ou `execute_sql`), ou
- SQL Editor do painel Supabase.

Depois, em **Authentication → Sign In / Providers → Email**, desative o cadastro público ("Allow new users to sign up") e cadastre manualmente os usuários autorizados em **Authentication → Users**. Todos os usuários autenticados cadastrados podem adicionar, editar e remover anunciantes, imagens e vídeos.
