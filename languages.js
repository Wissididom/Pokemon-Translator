// The IDs are the language IDs used by PokeAPI
export const languages = [
  { id: "1", label: "日本語" },
  { id: "2", label: "Rōmaji" },
  { id: "3", label: "한국어" },
  { id: "4", label: "繁體中文" },
  { id: "12", label: "简体中文" },
  { id: "5", label: "Français" },
  { id: "6", label: "Deutsch" },
  { id: "7", label: "Español" },
  { id: "14", label: "Español (Latinoamérica)", hideIfSameAs: "7" },
  { id: "8", label: "Italiano" },
  { id: "9", label: "English" },
];

const ENGLISH = "9";

const discordLocales = {
  ja: "1",
  ko: "3",
  "zh-TW": "4",
  "zh-CN": "12",
  fr: "5",
  de: "6",
  "es-ES": "7",
  "es-419": "14",
  it: "8",
};

export function languageForLocale(locale) {
  return discordLocales[locale] ?? ENGLISH;
}
