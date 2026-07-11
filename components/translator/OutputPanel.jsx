"use client";

import { useState } from "react";
import { Copy, Check, Star, Lock } from "lucide-react";
import LanguageSelector from "./LanguageSelector";
import { getModelLabel } from "@/lib/models";

export default function OutputPanel({
  text,
  isLoading,
  targetLang,
  onTargetLangChange,
  isSaved,
  onSave,
  canSave,
  isLoggedIn = true,
  usedModel,
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (!text) return;

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        // Fallback untuk konteks tidak aman (http di IP lokal) atau browser lama
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch (err) {
      console.error("Gagal menyalin teks:", err);
    }
  }

  return (
    <div className="flex h-full flex-col rounded-card border border-hairline bg-surface-raised p-5 shadow-card">
      <div className="mb-3 flex items-center justify-between">
        <LanguageSelector value={targetLang} onChange={onTargetLangChange} />
        <span className="font-mono text-[10px] uppercase tracking-widest text-muted">
          Hasil terjemahan
        </span>
      </div>

      <div className="min-h-[220px] flex-1">
        {isLoading ? (
          <div
            className="space-y-3 pt-1"
            aria-live="polite"
            aria-label="Menerjemahkan"
          >
            <div className="h-4 w-11/12 animate-pulse rounded bg-hairline" />
            <div className="h-4 w-4/5 animate-pulse rounded bg-hairline" />
            <div className="h-4 w-2/3 animate-pulse rounded bg-hairline" />
          </div>
        ) : text ? (
          <p className="font-body text-lg leading-relaxed text-parchment">
            {text}
          </p>
        ) : (
          <p className="font-body text-lg italic text-muted/50">
            Hasil terjemahan akan muncul di sini…
          </p>
        )}
      </div>

      {usedModel && !isLoading && text && (
        <p className="mb-2 font-mono text-[10px] text-muted">
          Diterjemahkan dengan {getModelLabel(usedModel)}
        </p>
      )}

      <div className="mt-3 flex items-center justify-between border-t border-hairline pt-3">
        <button
          type="button"
          onClick={onSave}
          disabled={!canSave}
          title={
            !isLoggedIn
              ? "Masuk dulu untuk menyimpan ke Kamus Pribadi"
              : undefined
          }
          className={`flex items-center gap-1.5 font-mono text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
            isSaved ? "text-tone-slang" : "text-muted hover:text-parchment"
          }`}
        >
          {isLoggedIn ? (
            <Star size={14} fill={isSaved ? "currentColor" : "none"} />
          ) : (
            <Lock size={14} />
          )}
          {isSaved
            ? "Tersimpan di Kamus"
            : isLoggedIn
              ? "Simpan ke Kamus"
              : "Masuk untuk Simpan"}
        </button>

        <button
          type="button"
          onClick={handleCopy}
          disabled={!text}
          className="flex items-center gap-1.5 font-mono text-xs text-muted transition-colors hover:text-parchment disabled:cursor-not-allowed disabled:opacity-40"
        >
          {copied ? (
            <Check size={14} className="text-tone-casual" />
          ) : (
            <Copy size={14} />
          )}
          {copied ? "Tersalin" : "Salin"}
        </button>
      </div>
    </div>
  );
}
