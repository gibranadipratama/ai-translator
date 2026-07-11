import ReviewsBoard from "@/components/reviews/ReviewsBoard";

export default function ReviewsPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <p className="font-mono text-xs uppercase tracking-widest text-tone-slang">
        Suara pengguna
      </p>
      <h1 className="mb-8 font-display text-4xl italic text-parchment">
        Apa kata mereka soal LinguTone?
      </h1>
      <ReviewsBoard />
    </div>
  );
}
