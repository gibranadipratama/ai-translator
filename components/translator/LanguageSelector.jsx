"use client";

import { LANGUAGES } from "@/lib/languages";

export default function LanguageSelector({
  value,
  onChange,
  allowAuto = false,
  detectedLabel,
}) {
  const options = allowAuto ? LANGUAGES : LANGUAGES.filter((l) => l.code !== "auto");

  return (
    <div className="relative inline-flex items-center">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Pilih bahasa"
        className="appearance-none rounded-full border border-hairline bg-transparent py-1.5 pl-3 pr-8 font-mono text-xs uppercase tracking-wide text-parchment focus:outline-none"
      >
        {options.map((lang) => (
          <option key={lang.code} value={lang.code} className="bg-surface text-parchment">
            {lang.flag} {lang.name}
          </option>
        ))}
      </select>
      <svg
        className="pointer-events-none absolute right-2.5 h-3 w-3 text-muted"
        viewBox="0 0 12 12"
        fill="none"
      >
        <path d="M2.5 4.5L6 8l3.5-3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      {value === "auto" && detectedLabel && (
        <span className="ml-2 whitespace-nowrap font-mono text-[10px] text-tone-formal">
          terdeteksi: {detectedLabel}
        </span>
      )}
    </div>
  );
}
