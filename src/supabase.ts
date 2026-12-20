import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

function isPrivilegedKey(k: string): boolean {
  if (k.startsWith("sb_secret_")) return true;
  try {
    const payload = JSON.parse(atob(k.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    return payload?.role === "service_role";
  } catch {
    return false;
  }
}

function build() {
  if (!url || !key || !/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(url)) return null;
  if (isPrivilegedKey(key)) {
    console.error("Chave privilegiada (service_role/secret) detectada no front-end. Cloud desativado. Troque pela anon key e rotacione a chave exposta.");
    return null;
  }
  return createClient(url, key, {
    auth: { flowType: "pkce", persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
  });
}

export const supabase = build();

export type OAuthProvider = "google" | "discord";
