import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST() {
  // 1. Verifikasi dulu siapa yang benar-benar login lewat cookie session —
  //    bukan menerima user_id dari body request (itu bisa dipalsukan client).
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Kamu belum login." }, { status: 401 });
  }

  try {
    // 2. Baru pakai admin client (Secret Key, server-only) untuk menghapus
    //    HANYA user.id yang sudah tervalidasi di atas — tidak menerima id
    //    dari input pengguna sama sekali.
    const admin = createAdminClient();
    const { error } = await admin.auth.admin.deleteUser(user.id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server saat menghapus akun." },
      { status: 500 }
    );
  }
}
