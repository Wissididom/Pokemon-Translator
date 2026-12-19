import { languages } from "./languages.js";
import { findNames } from "./names.js";

export function createEmbed(pokemons, name, titleLanguage) {
  const result = findNames(pokemons, name);
  if (!result) return undefined;
  const { id, names } = result;
  return {
    title: `#${id} ${names[titleLanguage] ?? names[9] ?? name}`,
    thumbnail: {
      url: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`,
    },
    fields: languages
      .filter(
        (language) =>
          names[language.id] &&
          names[language.id] !== names[language.hideIfSameAs],
      )
      .map((language) => ({
        name: language.label,
        value: names[language.id],
        inline: true,
      })),
  };
}
