/**
 * Configuração da rota privada de autenticação e gerenciamento.
 *
 * Recomendado: defina VITE_ADMIN_PATH no .env e nas variáveis de ambiente da Vercel
 * com um caminho exclusivo (ex.: /painel-interno-sua-chave).
 *
 * Importante: ocultar a rota é uma camada extra de privacidade na interface;
 * a proteção real de dados é garantida pelo Supabase Auth + políticas RLS no servidor.
 */

const DEFAULT_PRIVATE_PATH = "/acesso-gestao-gln";
const BLOCKED_PUBLIC_SLUGS = new Set(["/admin", "/login", "/painel", "/dashboard", "/wp-admin"]);

function normalizePath(raw?: string): string {
  const cleaned = (raw ?? "").trim().replace(/\/+$/, "");
  if (!cleaned) return DEFAULT_PRIVATE_PATH;
  const withSlash = cleaned.startsWith("/") ? cleaned : `/${cleaned}`;
  if (BLOCKED_PUBLIC_SLUGS.has(withSlash.toLowerCase())) {
    return DEFAULT_PRIVATE_PATH;
  }
  return withSlash;
}

export const ADMIN_ACCESS_PATH = normalizePath(import.meta.env.VITE_ADMIN_PATH);
