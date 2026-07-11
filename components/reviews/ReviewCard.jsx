import StarRating from "./StarRating";

function timeAgo(dateString) {
  const seconds = Math.floor(
    (Date.now() - new Date(dateString).getTime()) / 1000,
  );
  const units = [
    { label: "tahun", secs: 31536000 },
    { label: "bulan", secs: 2592000 },
    { label: "hari", secs: 86400 },
    { label: "jam", secs: 3600 },
    { label: "menit", secs: 60 },
  ];
  for (const u of units) {
    const value = Math.floor(seconds / u.secs);
    if (value >= 1) return `${value} ${u.label} lalu`;
  }
  return "Baru saja";
}

export default function ReviewCard({ review, isOwn = false }) {
  const initial = review.display_name?.[0]?.toUpperCase() ?? "?";

  return (
    <div
      className={`rounded-card border p-5 shadow-card ${
        isOwn
          ? "border-tone-formal/40 bg-tone-formal/5"
          : "border-hairline bg-surface"
      }`}
    >
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-hairline bg-ink-soft font-mono text-xs font-semibold text-tone-formal">
            {initial}
          </span>
          <div>
            <p className="font-body text-sm text-parchment">
              {review.display_name}
              {isOwn && (
                <span className="ml-2 font-mono text-[10px] text-tone-formal">
                  (kamu)
                </span>
              )}
            </p>
            <p className="font-mono text-[10px] text-muted">
              {timeAgo(review.created_at)}
            </p>
          </div>
        </div>
        <StarRating value={review.rating} readOnly size={14} />
      </div>

      {review.comment && (
        <p className="font-body text-sm leading-relaxed text-parchment/90">
          {review.comment}
        </p>
      )}
    </div>
  );
}
