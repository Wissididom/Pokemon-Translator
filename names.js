// Ignores case, accents, punctuation and spaces, so that "farfetch'd" finds
// "Farfetch’d". Only strips Latin accents, because Japanese needs its marks.
function searchKey(name) {
  return normalizeName(name)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f\ufe0f\p{P}\s]/gu, "")
    .toLowerCase();
}

export function findTranslation(pokemons, name, lang) {
  const key = searchKey(name);
  if (!key) return undefined;
  const match = pokemons.find((p) => searchKey(p.name) === key);
  if (!match) return undefined;
  return pokemons.find(
    (p) =>
      p.pokemon_species_id === match.pokemon_species_id &&
      p.local_language_id == lang,
  );
}

// Uses the preferred language, unless the name is already in that language
export function getDefaultTarget(pokemons, name, preferred) {
  const translation = findTranslation(pokemons, name, preferred);
  return translation && searchKey(translation.name) === searchKey(name)
    ? "9" // English
    : preferred;
}

// Exact matches first, then names starting with the text, then the rest
export function getAutocompleteResponse(pokemons, entered) {
  const key = searchKey(entered);
  const ranked = [[], [], []];
  for (const name of new Set(pokemons.map((p) => p.name))) {
    const candidate = searchKey(name);
    if (candidate === key) ranked[0].push(name);
    else if (candidate.startsWith(key)) ranked[1].push(name);
    else if (candidate.includes(key)) ranked[2].push(name);
  }
  return ranked
    .flat()
    .slice(0, 25)
    .map((name) => ({ name, value: name }));
}

export function normalizeName(name) {
  return name
    .replace(/\s+/g, " ")
    .replace(/:female_sign:| ♀️|♀️/g, "♀")
    .replace(/:male_sign:| ♂️|♂️/g, "♂");
}
