export const LANGUAGES = [
  { code: "auto", name: "Deteksi Otomatis", flag: "🌐" },
  { code: "id", name: "Indonesia", flag: "🇮🇩" },
  { code: "en", name: "Inggris", flag: "🇬🇧" },
  { code: "ja", name: "Jepang", flag: "🇯🇵" },
  { code: "ko", name: "Korea", flag: "🇰🇷" },
  { code: "zh", name: "Mandarin", flag: "🇨🇳" },
  { code: "es", name: "Spanyol", flag: "🇪🇸" },
  { code: "fr", name: "Prancis", flag: "🇫🇷" },
  { code: "ar", name: "Arab", flag: "🇸🇦" },
  { code: "jv", name: "Jawa", flag: "🇮🇩" },
  { code: "su", name: "Sunda", flag: "🇮🇩" },
  { code: "ban", name: "Bali", flag: "🇮🇩" },
  { code: "min", name: "Minangkabau", flag: "🇮🇩" },
  { code: "bug", name: "Bugis", flag: "🇮🇩" },
  { code: "bbc", name: "Batak Toba", flag: "🇮🇩" },
  { code: "mad", name: "Madura", flag: "🇮🇩" },
  { code: "ace", name: "Aceh", flag: "🇮🇩" },
];

export function getLanguageName(code) {
  return LANGUAGES.find((l) => l.code === code)?.name ?? code;
}
