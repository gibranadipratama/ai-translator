"use client";

import { Star } from "lucide-react";

export default function StarRating({
  value = 0,
  onChange,
  size = 20,
  readOnly = false,
}) {
  const stars = [1, 2, 3, 4, 5];

  return (
    <div
      className="flex items-center gap-1"
      role={readOnly ? undefined : "radiogroup"}
      aria-label="Rating bintang"
    >
      {stars.map((star) => {
        const filled = star <= value;
        return (
          <button
            key={star}
            type="button"
            disabled={readOnly}
            onClick={() => onChange?.(star)}
            aria-label={`${star} bintang`}
            aria-checked={!readOnly ? star === value : undefined}
            role={!readOnly ? "radio" : undefined}
            className={
              readOnly
                ? "cursor-default"
                : "cursor-pointer transition-transform hover:scale-110"
            }
          >
            <Star
              size={size}
              strokeWidth={1.5}
              className={
                filled ? "fill-tone-slang text-tone-slang" : "text-hairline"
              }
            />
          </button>
        );
      })}
    </div>
  );
}
