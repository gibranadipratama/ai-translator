"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Mail, Lock, LogIn, UserPlus } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectedFrom = searchParams.get("redirectedFrom") || "/";
  const authError = searchParams.get("authError");

  const [mode, setMode] = useState("signin"); // 'signin' | 'signup'
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState(
    authError === "otp_expired"
      ? 'Link konfirmasi sudah kedaluwarsa atau sudah dipakai. Masukkan email kamu, lalu klik "Kirim ulang email konfirmasi" di bawah.'
      : authError
        ? "Link konfirmasi gagal diproses. Coba kirim ulang email konfirmasi."
        : null,
  );
  const [infoMsg, setInfoMsg] = useState(null);
  const [isResending, setIsResending] = useState(false);

  async function handleResendConfirmation() {
    if (!email.trim()) {
      setErrorMsg(
        "Isi email kamu dulu di kolom di atas, baru klik kirim ulang.",
      );
      return;
    }
    setIsResending(true);
    setErrorMsg(null);
    setInfoMsg(null);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.resend({
        type: "signup",
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) {
        setErrorMsg(error.message);
        return;
      }
      setInfoMsg(
        "Email konfirmasi baru sudah dikirim. Cek inbox (dan folder spam).",
      );
    } catch {
      setErrorMsg("Tidak bisa terhubung ke server. Coba lagi.");
    } finally {
      setIsResending(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setIsSubmitting(true);

    const supabase = createClient();

    try {
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) {
          setErrorMsg(
            error.message === "Invalid login credentials"
              ? "Email atau kata sandi salah."
              : error.message,
          );
          return;
        }
        router.push(redirectedFrom);
        router.refresh();
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });
        if (error) {
          setErrorMsg(error.message);
          return;
        }
        setInfoMsg(
          "Akun dibuat. Cek email kamu untuk konfirmasi sebelum login (kecuali konfirmasi email dimatikan di project Supabase).",
        );
      }
    } catch {
      setErrorMsg("Tidak bisa terhubung ke server. Coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-6 py-16">
      <p className="font-mono text-xs uppercase tracking-widest text-tone-slang">
        {mode === "signin" ? "Masuk" : "Daftar akun"}
      </p>
      <h1 className="mb-8 font-display text-3xl italic text-parchment">
        {mode === "signin"
          ? "Selamat datang kembali."
          : "Bikin akun dulu, yuk."}
      </h1>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-card border border-hairline bg-surface p-6 shadow-card"
      >
        <div>
          <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wide text-muted">
            Email
          </label>
          <div className="flex items-center gap-2 rounded-lg border border-hairline bg-ink-soft px-3 py-2.5">
            <Mail size={16} className="text-muted" />
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="kamu@email.com"
              className="w-full bg-transparent text-sm text-parchment placeholder:text-muted/50 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wide text-muted">
            Kata sandi
          </label>
          <div className="flex items-center gap-2 rounded-lg border border-hairline bg-ink-soft px-3 py-2.5">
            <Lock size={16} className="text-muted" />
            <input
              type="password"
              required
              minLength={6}
              autoComplete={
                mode === "signin" ? "current-password" : "new-password"
              }
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 6 karakter"
              className="w-full bg-transparent text-sm text-parchment placeholder:text-muted/50 focus:outline-none"
            />
          </div>
        </div>

        {errorMsg && (
          <p className="rounded-lg border border-tone-slang/40 bg-tone-slang/10 px-3 py-2 font-mono text-xs text-tone-slang">
            {errorMsg}
          </p>
        )}
        {infoMsg && (
          <p className="rounded-lg border border-tone-casual/40 bg-tone-casual/10 px-3 py-2 font-mono text-xs text-tone-casual">
            {infoMsg}
          </p>
        )}

        {authError && (
          <button
            type="button"
            onClick={handleResendConfirmation}
            disabled={isResending}
            className="w-full rounded-full border border-tone-formal/50 px-4 py-2 text-sm font-medium text-tone-formal transition-colors hover:bg-tone-formal/10 disabled:opacity-50"
          >
            {isResending ? "Mengirim…" : "Kirim ulang email konfirmasi"}
          </button>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-tone-formal px-4 py-2.5 text-sm font-medium text-ink transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {mode === "signin" ? <LogIn size={16} /> : <UserPlus size={16} />}
          {isSubmitting ? "Memproses…" : mode === "signin" ? "Masuk" : "Daftar"}
        </button>
      </form>

      <p className="mt-4 text-center font-mono text-xs text-muted">
        {mode === "signin" ? (
          <>
            Belum punya akun?{" "}
            <button
              type="button"
              onClick={() => {
                setMode("signup");
                setErrorMsg(null);
                setInfoMsg(null);
              }}
              className="text-tone-formal hover:underline"
            >
              Daftar di sini
            </button>
          </>
        ) : (
          <>
            Sudah punya akun?{" "}
            <button
              type="button"
              onClick={() => {
                setMode("signin");
                setErrorMsg(null);
                setInfoMsg(null);
              }}
              className="text-tone-formal hover:underline"
            >
              Masuk di sini
            </button>
          </>
        )}
      </p>

      <p className="mt-6 text-center">
        <Link
          href="/"
          className="font-mono text-xs text-muted hover:text-parchment"
        >
          ← Kembali ke Penerjemah (tanpa login)
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
