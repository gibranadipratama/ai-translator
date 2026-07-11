"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Send, Trash2 } from "lucide-react";
import StarRating from "./StarRating";
import { useAuth } from "@/components/AuthProvider";

export default function ReviewForm({ ownReview, onSaved, onDeleted }) {
  const router = useRouter();
  const { user, supabase } = useAuth();

  const [rating, setRating] = useState(ownReview?.rating ?? 0);
  const [comment, setComment] = useState(ownReview?.comment ?? "");
  const [displayName, setDisplayName] = useState(
    ownReview?.display_name ?? user?.email?.split("@")[0] ?? "",
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  // Sistem ulasan wajib login, sama seperti Kamus Pribadi. Batasan
  // sebenarnya tetap ditegakkan oleh RLS di Supabase (lihat
  // supabase/schema.sql) — tampilan ini murni untuk UX.
  if (!user) {
    return (
      <div className="rounded-card border border-dashed border-hairline p-6 text-center">
        <p className="mb-3 font-body text-parchment">
          Masuk dulu untuk menulis ulasan.
        </p>
        <button
          type="button"
          onClick={() => router.push("/login?redirectedFrom=/reviews")}
          className="rounded-full bg-tone-formal px-4 py-2 text-sm font-medium text-ink transition-opacity hover:opacity-90"
        >
          Masuk
        </button>
      </div>
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (rating === 0) {
      setErrorMsg("Pilih rating bintang dulu, ya.");
      return;
    }
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      const { data, error } = await supabase
        .from("reviews")
        .upsert(
          {
            user_id: user.id,
            rating,
            comment: comment.trim() || null,
            display_name: displayName.trim() || "Pengguna",
          },
          { onConflict: "user_id" },
        )
        .select()
        .single();

      if (error) throw error;
      onSaved(data);
    } catch (err) {
      console.error(err);
      setErrorMsg("Gagal menyimpan ulasan. Coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!ownReview) return;
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      const { error } = await supabase
        .from("reviews")
        .delete()
        .eq("id", ownReview.id);
      if (error) throw error;
      onDeleted();
      setRating(0);
      setComment("");
    } catch (err) {
      console.error(err);
      setErrorMsg("Gagal menghapus ulasan. Coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-card border border-hairline bg-surface p-6 shadow-card"
    >
      <h2 className="font-display text-lg italic text-parchment">
        {ownReview ? "Ubah ulasanmu" : "Tulis ulasan"}
      </h2>

      <StarRating value={rating} onChange={setRating} size={26} />

      <input
        type="text"
        value={displayName}
        onChange={(e) => setDisplayName(e.target.value)}
        placeholder="Nama yang ditampilkan"
        maxLength={40}
        className="w-full rounded-lg border border-hairline bg-ink-soft px-3 py-2 text-sm text-parchment placeholder:text-muted/50 focus:outline-none"
      />

      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Ceritain pengalaman kamu pakai LinguTone… (opsional)"
        maxLength={500}
        rows={3}
        className="w-full resize-none rounded-lg border border-hairline bg-ink-soft px-3 py-2 text-sm text-parchment placeholder:text-muted/50 focus:outline-none"
      />

      {errorMsg && (
        <p className="rounded-lg border border-tone-slang/40 bg-tone-slang/10 px-3 py-2 font-mono text-xs text-tone-slang">
          {errorMsg}
        </p>
      )}

      <div className="flex items-center gap-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex items-center gap-1.5 rounded-full bg-tone-formal px-4 py-2 text-sm font-medium text-ink transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          <Send size={14} />
          {isSubmitting
            ? "Menyimpan…"
            : ownReview
              ? "Perbarui"
              : "Kirim ulasan"}
        </button>

        {ownReview && (
          <button
            type="button"
            onClick={handleDelete}
            disabled={isSubmitting}
            className="flex items-center gap-1.5 rounded-full border border-tone-slang/50 px-4 py-2 text-sm text-tone-slang transition-colors hover:bg-tone-slang/10 disabled:opacity-50"
          >
            <Trash2 size={14} />
            Hapus
          </button>
        )}
      </div>
    </form>
  );
}
