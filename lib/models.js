export const AI_MODELS = [
  {
    id: "auto",
    label: "Otomatis (disarankan)",
    hint: "Coba model tercepat dulu, otomatis pindah kalau sibuk",
  },
  {
    id: "gemini-2.5-flash-lite",
    label: "Gemini 2.5 Flash-Lite",
    hint: "Lebih cepat, kuota gratis harian paling besar",
  },
  {
    id: "gemini-2.5-flash",
    label: "Gemini 2.5 Flash",
    hint: "Kualitas sedikit lebih baik, kuota gratis lebih kecil",
  },
  {
    id: "gemini-3.5-flash",
    label: "Gemini 3.5 Flash",
    hint: "Kualitas Paling cepat, kuota gratis lebih kecil",
  },
];

// Urutan model yang dicoba kalau pengguna memilih "Otomatis".
export const AUTO_MODEL_ORDER = ["gemini-2.5-flash-lite", "gemini-2.5-flash"];

export function isValidModelId(id) {
  return AI_MODELS.some((m) => m.id === id);
}

export function getModelLabel(id) {
  return AI_MODELS.find((m) => m.id === id)?.label ?? id;
}
