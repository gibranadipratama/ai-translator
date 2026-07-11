"use client";

import StarRating from "./StarRating";

export default function RatingSummary({ reviews }) {
  const total = reviews.length;
  const average =
    total > 0 ? reviews.reduce((sum, r) => sum + r.rating, 0) / total : 0;

  const distribution = [5, 4, 3, 2, 1].map((star) => {
    const count = reviews.filter((r) => r.rating === star).length;
    const percent = total > 0 ? Math.round((count / total) * 100) : 0;
    return { star, count, percent };
  });

  return (
    <div className="grid grid-cols-1 gap-8 rounded-card border border-hairline bg-surface p-6 shadow-card sm:grid-cols-[auto_1fr] sm:gap-10">
      {/* Angka besar — elemen paling dominan di hierarki visual */}
      <div className="flex flex-row items-center gap-4 sm:flex-col sm:items-center sm:justify-center sm:border-r sm:border-hairline sm:pr-10">
        <p className="font-display text-6xl italic leading-none text-parchment">
          {total > 0 ? average.toFixed(1) : "—"}
        </p>
        <div className="flex flex-col items-start gap-1 sm:items-center">
          <StarRating value={Math.round(average)} readOnly size={16} />
          <p className="font-mono text-xs text-muted">
            {total} {total === 1 ? "ulasan" : "ulasan"}
          </p>
        </div>
      </div>

      {/* Distribusi — pendukung, lebih kecil & lebih tenang */}
      <div className="flex flex-col justify-center gap-2">
        {distribution.map(({ star, count, percent }) => (
          <div key={star} className="flex items-center gap-3">
            <span className="w-3 font-mono text-xs text-muted">{star}</span>
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink-soft">
              <div
                className="h-full rounded-full bg-tone-slang transition-all duration-500"
                style={{ width: `${percent}%` }}
              />
            </div>
            <span className="w-8 text-right font-mono text-xs text-muted">
              {count}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
