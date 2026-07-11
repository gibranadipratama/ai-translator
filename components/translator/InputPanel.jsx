"use client";

import LanguageSelector from "./LanguageSelector";

const MAX_CHARS = 2000;

export default function InputPanel({
  text,
  onTextChange,
  sourceLang,
  onSourceLangChange,
  detectedLabel,
}) {
  const remaining = MAX_CHARS - text.length;
  const isNearLimit = remaining < 100;

  return (
    <div className="flex h-full flex-col rounded-card border border-hairline bg-surface p-5 shadow-card">
      <div className="mb-3 flex items-center justify-between">
        <LanguageSelector
          value={sourceLang}
          onChange={onSourceLangChange}
          allowAuto
          detectedLabel={detectedLabel}
        />
        <span className="font-mono text-[10px] uppercase tracking-widest text-muted">
          Naskah asli
        </span>
      </div>

      <textarea
        value={text}
        onChange={(e) => {
          if (e.target.value.length <= MAX_CHARS) onTextChange(e.target.value);
        }}
        placeholder="Ketik atau tempel teks di sini…"
        className="min-h-[220px] flex-1 resize-none bg-transparent font-body text-lg leading-relaxed text-parchment placeholder:text-muted/60 focus:outline-none"
      />

      <div className="mt-3 flex items-center justify-between border-t border-hairline pt-3">
        <span
          className={`font-mono text-xs ${
            isNearLimit ? "text-tone-slang" : "text-muted"
          }`}
        >
          {text.length} / {MAX_CHARS}
        </span>
        {text.length > 0 && (
          <button
            type="button"
            onClick={() => onTextChange("")}
            className="font-mono text-xs text-muted hover:text-parchment"
          >
            Bersihkan
          </button>
        )}
      </div>
    </div>
  );
}
