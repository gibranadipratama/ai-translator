"use client";

const TONES = [
  { key: "formal", label: "Formal", hint: "Email, dokumen resmi", color: "bg-tone-formal" },
  { key: "casual", label: "Santai", hint: "Obrolan sehari-hari", color: "bg-tone-casual" },
  { key: "slang", label: "Gaul", hint: "Idiom & bahasa anak muda", color: "bg-tone-slang" },
];

const POSITION = {
  formal: "translate-x-0",
  casual: "translate-x-full",
  slang: "translate-x-[200%]",
};

const THUMB_COLOR = {
  formal: "bg-tone-formal/20",
  casual: "bg-tone-casual/20",
  slang: "bg-tone-slang/20",
};

export default function ToneDial({ value, onChange }) {
  const active = TONES.find((t) => t.key === value);

  return (
    <div>
      <div className="tone-dial w-full max-w-xs" role="radiogroup" aria-label="Gaya bahasa hasil terjemahan">
        <div
          className={`tone-dial-thumb w-1/3 ${THUMB_COLOR[value]} ${POSITION[value]}`}
          style={{ left: 0 }}
          aria-hidden
        />
        {TONES.map((t) => (
          <button
            key={t.key}
            type="button"
            role="radio"
            aria-checked={value === t.key}
            onClick={() => onChange(t.key)}
            className={`rounded-full px-3 py-2 text-xs font-medium transition-colors ${
              value === t.key ? "text-parchment" : "text-muted hover:text-parchment"
            }`}
          >
            <span className="flex items-center justify-center gap-1.5">
              <span className={`h-1.5 w-1.5 rounded-full ${t.color}`} />
              {t.label}
            </span>
          </button>
        ))}
      </div>
      <p className="mt-2 font-mono text-[11px] text-muted">{active.hint}</p>
    </div>
  );
}
