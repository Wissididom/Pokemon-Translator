export function findTranslation(pokemons, name, lang) {
  const match = pokemons.find(
    (p) => p.name.toLowerCase() === name.toLowerCase(),
  );
  if (!match) return undefined;
  return pokemons.find(
    (p) =>
      p.pokemon_species_id === match.pokemon_species_id &&
      p.local_language_id == lang,
  );
}

export function getAutocompleteResponse(pokemons, entered) {
  const lower = entered.toLowerCase();
  const seen = new Set();
  return pokemons
    .filter((p) => p.name.toLowerCase().includes(lower))
    .filter((p) => !seen.has(p.name) && seen.add(p.name))
    .slice(0, 25)
    .map((p) => ({ name: p.name, value: p.name }));
}

export function normalizeName(name) {
  return name
    .replace(/\s+/g, " ")
    .replace(/:female_sign:| ♀️|♀️/g, "♀")
    .replace(/:male_sign:| ♂️|♂️/g, "♂");
}
