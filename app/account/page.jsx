import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AccountForm from "./AccountForm";

export default async function AccountPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Lapisan pertahanan kedua di server: walau middleware sudah menjaga
  // route ini, kita cek ulang di sini supaya halaman tidak pernah
  // merender data akun tanpa user yang tervalidasi.
  if (!user) {
    redirect("/login?redirectedFrom=/account");
  }

  return (
    <div className="mx-auto max-w-md px-6 py-16">
      <p className="font-mono text-xs uppercase tracking-widest text-tone-slang">
        Kelola akun
      </p>
      <h1 className="mb-8 font-display text-3xl italic text-parchment">
        Pengaturan akunmu.
      </h1>
      <AccountForm email={user.email} />
    </div>
  );
}
