"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Trash2, ShieldAlert } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function AccountForm({ email }) {
  const router = useRouter();

  const [newPassword, setNewPassword] = useState("");
  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState(null);
  const [passwordErr, setPasswordErr] = useState(null);

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteErr, setDeleteErr] = useState(null);

  async function handleChangePassword(e) {
    e.preventDefault();
    setPasswordMsg(null);
    setPasswordErr(null);
    setIsSavingPassword(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) {
        setPasswordErr(error.message);
        return;
      }
      setPasswordMsg("Kata sandi berhasil diperbarui.");
      setNewPassword("");
    } catch {
      setPasswordErr("Tidak bisa terhubung ke server. Coba lagi.");
    } finally {
      setIsSavingPassword(false);
    }
  }

  async function handleDeleteAccount() {
    setDeleteErr(null);
    setIsDeleting(true);
    try {
      const res = await fetch("/api/account/delete", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setDeleteErr(data.error || "Gagal menghapus akun.");
        return;
      }
      const supabase = createClient();
      await supabase.auth.signOut();
      router.push("/");
      router.refresh();
    } catch {
      setDeleteErr("Tidak bisa terhubung ke server. Coba lagi.");
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-card border border-hairline bg-surface p-6 shadow-card">
        <p className="mb-1 font-mono text-[11px] uppercase tracking-wide text-muted">
          Email
        </p>
        <p className="font-body text-parchment">{email}</p>
      </div>

      <form
        onSubmit={handleChangePassword}
        className="space-y-4 rounded-card border border-hairline bg-surface p-6 shadow-card"
      >
        <h2 className="flex items-center gap-2 font-display text-lg italic text-parchment">
          <KeyRound size={18} className="text-tone-formal" />
          Ganti kata sandi
        </h2>

        <input
          type="password"
          required
          minLength={6}
          autoComplete="new-password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          placeholder="Kata sandi baru (min. 6 karakter)"
          className="w-full rounded-lg border border-hairline bg-ink-soft px-3 py-2.5 text-sm text-parchment placeholder:text-muted/50 focus:outline-none"
        />

        {passwordErr && (
          <p className="rounded-lg border border-tone-slang/40 bg-tone-slang/10 px-3 py-2 font-mono text-xs text-tone-slang">
            {passwordErr}
          </p>
        )}
        {passwordMsg && (
          <p className="rounded-lg border border-tone-casual/40 bg-tone-casual/10 px-3 py-2 font-mono text-xs text-tone-casual">
            {passwordMsg}
          </p>
        )}

        <button
          type="submit"
          disabled={isSavingPassword}
          className="rounded-full bg-tone-formal px-4 py-2 text-sm font-medium text-ink transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {isSavingPassword ? "Menyimpan…" : "Simpan kata sandi"}
        </button>
      </form>

      <div className="space-y-3 rounded-card border border-tone-slang/30 bg-tone-slang/5 p-6 shadow-card">
        <h2 className="flex items-center gap-2 font-display text-lg italic text-tone-slang">
          <ShieldAlert size={18} />
          Zona berbahaya
        </h2>
        <p className="font-mono text-xs text-muted">
          Menghapus akun akan menghapus seluruh kata di Kamus Pribadi kamu
          secara permanen. Tindakan ini tidak bisa dibatalkan.
        </p>

        {deleteErr && (
          <p className="rounded-lg border border-tone-slang/40 bg-tone-slang/10 px-3 py-2 font-mono text-xs text-tone-slang">
            {deleteErr}
          </p>
        )}

        {!showDeleteConfirm ? (
          <button
            type="button"
            onClick={() => setShowDeleteConfirm(true)}
            className="flex items-center gap-2 rounded-full border border-tone-slang/50 px-4 py-2 text-sm font-medium text-tone-slang transition-colors hover:bg-tone-slang/10"
          >
            <Trash2 size={15} />
            Hapus akun
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs text-parchment">Yakin?</span>
            <button
              type="button"
              onClick={handleDeleteAccount}
              disabled={isDeleting}
              className="rounded-full bg-tone-slang px-4 py-2 text-sm font-medium text-ink transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {isDeleting ? "Menghapus…" : "Ya, hapus permanen"}
            </button>
            <button
              type="button"
              onClick={() => setShowDeleteConfirm(false)}
              disabled={isDeleting}
              className="rounded-full border border-hairline px-4 py-2 text-sm text-muted hover:text-parchment"
            >
              Batal
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
