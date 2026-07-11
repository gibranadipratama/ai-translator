"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeftRight, RotateCw } from "lucide-react";
import InputPanel from "./InputPanel";
import OutputPanel from "./OutputPanel";
import ToneDial from "./ToneDial";
import ModelSelector from "./ModelSelector";
import { useDebounce } from "@/lib/useDebounce";
import { useAuth } from "@/components/AuthProvider";

const MODEL_STORAGE_KEY = "linguTone:preferredModel";

export default function TranslatorWorkspace() {
  const router = useRouter();
  const { user, isLoading: isAuthLoading, supabase } = useAuth();

  const [sourceText, setSourceText] = useState("");
  const [sourceLang, setSourceLang] = useState("auto");
  const [targetLang, setTargetLang] = useState("id");
  const [tone, setTone] = useState("casual");
  const [model, setModel] = useState("auto");

  const [translatedText, setTranslatedText] = useState("");
  const [detectedLanguage, setDetectedLanguage] = useState(null);
  const [usedModel, setUsedModel] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [canRetry, setCanRetry] = useState(false);

  // Muat preferensi model dari kunjungan sebelumnya (kalau ada).
  useEffect(() => {
    const saved = window.localStorage.getItem(MODEL_STORAGE_KEY);
    if (saved) setModel(saved);
  }, []);

  function handleModelChange(newModel) {
    setModel(newModel);
    window.localStorage.setItem(MODEL_STORAGE_KEY, newModel);
  }

  // Menunggu 500ms setelah pengguna berhenti mengetik sebelum menembak API.
  const debouncedText = useDebounce(sourceText, 500);

  const runTranslate = useCallback(async () => {
    if (!debouncedText.trim()) {
      setTranslatedText("");
      return;
    }
    setIsLoading(true);
    setErrorMsg(null);
    setCanRetry(false);
    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: debouncedText,
          sourceLang,
          targetLang,
          tone,
          model,
        }),
      });
      const data = await res.json();
      if (data.error) {
        setErrorMsg(data.error);
        setCanRetry(Boolean(data.canRetry));
        return;
      }
      setTranslatedText(data.translatedText);
      if (data.detectedLanguage) setDetectedLanguage(data.detectedLanguage);
      if (data.usedModel) setUsedModel(data.usedModel);
    } catch {
      setErrorMsg(
        "Tidak bisa terhubung ke server terjemahan. Periksa koneksi internet kamu.",
      );
      setCanRetry(true);
    } finally {
      setIsLoading(false);
    }
  }, [debouncedText, sourceLang, targetLang, tone, model]);

  useEffect(() => {
    runTranslate();
    setIsSaved(false);
  }, [runTranslate]);

  function handleSwap() {
    if (sourceLang === "auto") return; // tidak bisa swap kalau sumber masih auto-detect
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
    setSourceText(translatedText);
    setTranslatedText(sourceText);
  }

  async function handleSave() {
    if (!sourceText.trim() || !translatedText.trim()) return;

    // Sistem kamus wajib login. Kalau belum, arahkan ke halaman login dan kembalikan ke halaman ini setelah berhasil masuk.
    if (!user) {
      router.push("/login?redirectedFrom=/");
      return;
    }

    try {
      const { error } = await supabase.from("word_bank").insert({
        user_id: user.id,
        source_text: sourceText,
        translated_text: translatedText,
        source_lang:
          sourceLang === "auto" ? (detectedLanguage ?? "auto") : sourceLang,
        target_lang: targetLang,
        tone,
      });
      if (error) throw error;
      setIsSaved(true);
    } catch (err) {
      console.error(err);
      setErrorMsg(
        "Gagal menyimpan ke Kamus Pribadi. Periksa koneksi Supabase.",
      );
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-tone-slang">
            Penerjemah berbasis AI
          </p>
          <h1 className="font-display text-4xl italic text-parchment">
            Paham makna, bukan cuma kata
          </h1>
        </div>
        <div className="flex flex-wrap items-start gap-4">
          <ModelSelector value={model} onChange={handleModelChange} />
          <ToneDial value={tone} onChange={setTone} />
        </div>
      </div>

      {errorMsg && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-tone-slang/40 bg-tone-slang/10 px-4 py-3">
          <p className="font-mono text-xs text-tone-slang">{errorMsg}</p>
          {canRetry && (
            <button
              type="button"
              onClick={runTranslate}
              className="flex items-center gap-1.5 whitespace-nowrap rounded-full border border-tone-slang/50 px-3 py-1.5 font-mono text-xs text-tone-slang transition-colors hover:bg-tone-slang/10"
            >
              <RotateCw size={12} />
              Coba lagi
            </button>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-[1fr_auto_1fr]">
        <InputPanel
          text={sourceText}
          onTextChange={setSourceText}
          sourceLang={sourceLang}
          onSourceLangChange={setSourceLang}
          detectedLabel={sourceLang === "auto" ? detectedLanguage : null}
        />

        <div className="flex items-center justify-center">
          <button
            type="button"
            onClick={handleSwap}
            disabled={sourceLang === "auto"}
            aria-label="Tukar bahasa"
            className="rounded-full border border-hairline bg-ink-soft p-3 text-muted transition-colors hover:text-parchment disabled:cursor-not-allowed disabled:opacity-30 md:rotate-0"
          >
            <ArrowLeftRight size={18} />
          </button>
        </div>

        <OutputPanel
          text={translatedText}
          isLoading={isLoading}
          targetLang={targetLang}
          onTargetLangChange={setTargetLang}
          isSaved={isSaved}
          onSave={handleSave}
          canSave={!isLoading && !!translatedText}
          isLoggedIn={!isAuthLoading && !!user}
          usedModel={usedModel}
        />
      </div>
    </div>
  );
}
