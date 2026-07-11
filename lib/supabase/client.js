"use client";

import { createBrowserClient } from "@supabase/ssr";

/**
 * Client Supabase untuk komponen yang berjalan di browser.
 * Session disimpan di cookie (bukan localStorage) supaya middleware &
 * Server Component bisa membaca status login yang sama.
 */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}
