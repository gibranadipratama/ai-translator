import { createClient as createSupabaseClient } from "@supabase/supabase-js";

/**
 * Client admin dengan Secret Key (service_role). HANYA boleh dipakai di
 * Route Handler / server code. Bisa bypass semua RLS, jadi jangan pernah
 * diimpor ke Client Component atau dikirim ke browser.
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!serviceRoleKey) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY belum diset di .env.local (dibutuhkan untuk operasi admin seperti hapus akun)."
    );
  }

  return createSupabaseClient(url, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
