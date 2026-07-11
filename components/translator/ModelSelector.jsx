"use client";

import { Cpu } from "lucide-react";
import { AI_MODELS } from "@/lib/models";

export default function ModelSelector({ value, onChange }) {
  const active = AI_MODELS.find((m) => m.id === value) ?? AI_MODELS[0];

  return (
    <div>
      <div className="relative inline-flex items-center gap-1.5 rounded-full border border-hairline bg-ink-soft px-3 py-1.5">
        <Cpu size={13} className="text-muted" />
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-label="Pilih model AI"
          className="appearance-none bg-transparent pr-5 font-mono text-xs text-parchment focus:outline-none"
        >
          {AI_MODELS.map((m) => (
            <option
              key={m.id}
              value={m.id}
              className="bg-surface text-parchment"
            >
              {m.label}
            </option>
          ))}
        </select>
        <svg
          className="pointer-events-none absolute right-2.5 h-3 w-3 text-muted"
          viewBox="0 0 12 12"
          fill="none"
        >
          <path
            d="M2.5 4.5L6 8l3.5-3.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <p className="mt-1.5 font-mono text-[10px] text-muted">{active.hint}</p>
    </div>
  );
}
