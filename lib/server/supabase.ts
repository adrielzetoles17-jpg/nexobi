import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Clientes Supabase de servidor. Nunca importar este arquivo em código
 * de navegador: ele lê variáveis sem prefixo NEXT_PUBLIC.
 */

function supabaseUrl(): string | null {
  return process.env.NEXT_PUBLIC_SUPABASE_URL ?? null;
}

/**
 * Cliente agindo como o usuário logado: usa a chave pública + o token
 * de sessão enviado pelo navegador, então as políticas RLS valem
 * normalmente e o isolamento por workspace é garantido pelo banco.
 */
export function createUserClient(accessToken: string): SupabaseClient | null {
  const url = supabaseUrl();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;
  return createClient(url, anonKey, {
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/**
 * Cliente administrativo (service role), somente para processos sem
 * sessão de usuário, como o webhook de canal. Ignora RLS: quem chama
 * é responsável por resolver o workspace correto antes de escrever.
 * Retorna null quando SUPABASE_SERVICE_ROLE_KEY não está configurada.
 */
export function createServiceClient(): SupabaseClient | null {
  const url = supabaseUrl();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/** Extrai o token Bearer do cabeçalho Authorization, se houver. */
export function bearerToken(request: Request): string | null {
  const header = request.headers.get("authorization") ?? "";
  const [scheme, token] = header.split(" ");
  return scheme?.toLowerCase() === "bearer" && token ? token : null;
}
