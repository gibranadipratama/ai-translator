"use client";

import { Trash2 } from "lucide-react";
import { getLanguageName } from "@/lib/languages";

const TONE_COLOR = {
  formal: "border-l-tone-formal",
  casual: "border-l-tone-casual",
  slang: "border-l-tone-slang",
};

const TONE_LABEL = {
  formal: "Formal",
  casual: "Santai",
  slang: "Gaul",
};

export default function WordCard({ entry, onDelete }) {
  return (
    <div
      className={`group relative rounded-card border border-hairline border-l-4 bg-surface p-5 shadow-card transition-transform hover:-translate-y-0.5 ${
        TONE_COLOR[entry.tone] ?? "border-l-tone-casual"
      }`}
    >
      <div className="mb-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-muted">
        <span>
          {getLanguageName(entry.source_lang)} → {getLanguageName(entry.target_lang)}
        </span>
        <span>{TONE_LABEL[entry.tone] ?? entry.tone}</span>
      </div>

      <p className="mb-2 font-body text-base text-parchment">{entry.source_text}</p>
      <p className="font-display text-lg italic text-tone-casual">{entry.translated_text}</p>

      <button
        type="button"
        onClick={() => onDelete(entry.id)}
        aria-label="Hapus kata ini"
        className="absolute right-4 top-4 text-muted opacity-0 transition-opacity hover:text-tone-slang group-hover:opacity-100"
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
}
