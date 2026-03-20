// ============================================================
// ForkIt — API Fetch Wrapper
// Always calls https://forkit-ashy.vercel.app/api/*
// ============================================================
import { supabase } from '@/lib/supabase';

const API_BASE = process.env.EXPO_PUBLIC_API_BASE ?? 'https://forkit-ashy.vercel.app';

export async function apiFetch(path: string, opts?: RequestInit): Promise<Response> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;

  return fetch(`${API_BASE}${path}`, {
    ...opts,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(opts?.headers ?? {}),
    },
  });
}
