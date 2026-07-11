import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/";
  const errorCode = searchParams.get("error_code");

  if (errorCode) {
    // Link konfirmasi kedaluwarsa/sudah dipakai/dipindai duluan oleh email
    // client. Arahkan ke /login supaya pengguna bisa minta link baru.
    return NextResponse.redirect(`${origin}/login?authError=${errorCode}`);
  }

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  return NextResponse.redirect(`${origin}/login?authError=callback_failed`);
}
