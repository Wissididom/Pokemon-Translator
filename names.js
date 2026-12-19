// Ignores case, accents, punctuation and spaces, so that "farfetch'd" finds
// "Farfetch’d". Only strips Latin accents, because Japanese needs its marks.
function searchKey(name) {
  return normalizeName(name)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f\ufe0f\p{P}\s]/gu, "")
    .toLowerCase();
}

// Returns the Pokédex number and the names by language ID
export function findNames(pokemons, name) {
  const key = searchKey(name);
  if (!key) return undefined;
  const match = pokemons.find((p) => searchKey(p.name) === key);
  if (!match) return undefined;
  const id = match.pokemon_species_id;
  const names = {};
  for (const p of pokemons) {
    if (p.pokemon_species_id === id) names[p.local_language_id] = p.name;
  }
  return { id, names };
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
