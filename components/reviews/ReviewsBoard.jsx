"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import RatingSummary from "./RatingSummary";
import ReviewForm from "./ReviewForm";
import ReviewCard from "./ReviewCard";

export default function ReviewsBoard() {
  const { user, supabase } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);

  useEffect(() => {
    fetchReviews();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function fetchReviews() {
    setIsLoading(true);
    const { data, error } = await supabase
      .from("reviews")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setErrorMsg("Tidak bisa memuat ulasan. Periksa koneksi Supabase.");
    } else {
      setReviews(data);
      setErrorMsg(null);
    }
    setIsLoading(false);
  }

  const ownReview = user
    ? (reviews.find((r) => r.user_id === user.id) ?? null)
    : null;
  const otherReviews = reviews.filter((r) => r.id !== ownReview?.id);

  function handleSaved(saved) {
    setReviews((prev) => {
      const exists = prev.some((r) => r.id === saved.id);
      return exists
        ? prev.map((r) => (r.id === saved.id ? saved : r))
        : [saved, ...prev];
    });
  }

  function handleDeleted() {
    if (!ownReview) return;
    setReviews((prev) => prev.filter((r) => r.id !== ownReview.id));
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-40 animate-pulse rounded-card bg-surface" />
        <div className="h-48 animate-pulse rounded-card bg-surface" />
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="rounded-lg border border-tone-slang/40 bg-tone-slang/10 px-4 py-3 font-mono text-xs text-tone-slang">
        {errorMsg}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* 1. Ringkasan — hierarki tertinggi, dilihat pertama kali */}
      <RatingSummary reviews={reviews} />

      {/* 2. Aksi utama — tulis/ubah ulasan sendiri */}
      <ReviewForm
        ownReview={ownReview}
        onSaved={handleSaved}
        onDeleted={handleDeleted}
      />

      {/* 3. Daftar — konten pendukung, ditelusuri paling akhir */}
      <div className="space-y-4">
        <h2 className="font-mono text-xs uppercase tracking-widest text-muted">
          {reviews.length} ulasan dari pengguna
        </h2>

        {reviews.length === 0 ? (
          <div className="rounded-card border border-dashed border-hairline p-12 text-center">
            <p className="font-display text-2xl italic text-parchment">
              Belum ada ulasan.
            </p>
            <p className="mt-2 font-mono text-xs text-muted">
              Jadilah yang pertama kasih rating buat LinguTone.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {ownReview && <ReviewCard review={ownReview} isOwn />}
            {otherReviews.map((r) => (
              <ReviewCard key={r.id} review={r} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
