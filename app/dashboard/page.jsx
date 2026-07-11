import WordGrid from "@/components/wordbank/WordGrid";

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <p className="font-mono text-xs uppercase tracking-widest text-tone-slang">
        Kamus pribadi
      </p>
      <h1 className="mb-8 font-display text-4xl italic text-parchment">
        Kata-kata yang kamu simpan.
      </h1>
      <WordGrid />
    </div>
  );
}
