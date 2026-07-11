"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import WordCard from "./WordCard";

export default function WordGrid() {
  const [supabase] = useState(() => createClient());
  const [entries, setEntries] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);

  useEffect(() => {
    fetchEntries();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function fetchEntries() {
    setIsLoading(true);
    const { data, error } = await supabase
      .from("word_bank")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setErrorMsg("Tidak bisa memuat Kamus Pribadi. Periksa koneksi Supabase.");
    } else {
      setEntries(data);
      setErrorMsg(null);
    }
    setIsLoading(false);
  }

  async function handleDelete(id) {
    const previous = entries;
    setEntries((prev) => prev.filter((e) => e.id !== id));
    const { error } = await supabase.from("word_bank").delete().eq("id", id);
    if (error) {
      setErrorMsg("Gagal menghapus kata. Coba lagi.");
      setEntries(previous);
    }
  }

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-32 animate-pulse rounded-card bg-surface" />
        ))}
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

  if (entries.length === 0) {
    return (
      <div className="rounded-card border border-dashed border-hairline p-12 text-center">
        <p className="font-display text-2xl italic text-parchment">Kamus kamu masih kosong.</p>
        <p className="mt-2 font-mono text-xs text-muted">
          Terjemahkan sesuatu, lalu tekan tombol bintang untuk menyimpannya di sini.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {entries.map((entry) => (
        <WordCard key={entry.id} entry={entry} onDelete={handleDelete} />
      ))}
    </div>
  );
}
