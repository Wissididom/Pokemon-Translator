import assert from "node:assert/strict";
import { test } from "node:test";
import {
  findTranslation,
  getAutocompleteResponse,
  getDefaultTarget,
  normalizeName,
} from "./names.js";

const row = (id, lang, name) => ({
  pokemon_species_id: id,
  local_language_id: lang,
  name,
});
const pokemons = [
  row("1", "5", "Bulbizarre"),
  row("1", "6", "Bisasam"),
  row("1", "9", "Bulbasaur"),
  row("25", "6", "Pikachu"),
  row("25", "9", "Pikachu"),
];

test("translates between languages, ignoring case", () => {
  assert.equal(findTranslation(pokemons, "bisasam", "5").name, "Bulbizarre");
});

test("returns undefined for unknown names and missing languages", () => {
  assert.equal(findTranslation(pokemons, "Missingno", "9"), undefined);
  assert.equal(findTranslation(pokemons, "Pikachu", "5"), undefined);
});

test("suggests matching names without duplicates", () => {
  assert.deepEqual(getAutocompleteResponse(pokemons, "PIKA"), [
    { name: "Pikachu", value: "Pikachu" },
  ]);
});

test("limits suggestions to the 25 that Discord allows", () => {
  const many = Array.from({ length: 30 }, (_, i) => row(`${i}`, "9", `P${i}`));
  assert.equal(getAutocompleteResponse(many, "").length, 25);
});

test("normalizes gender signs and whitespace", () => {
  assert.equal(normalizeName("Nidoran ♀️"), "Nidoran♀");
  assert.equal(normalizeName("Nidoran:male_sign:"), "Nidoran♂");
  assert.equal(normalizeName("Mr.   Mime"), "Mr. Mime");
});

test("ignores accents, punctuation and surrounding spaces", () => {
  const special = [
    row("83", "9", "Farfetch’d"),
    row("122", "9", "Mr. Mime"),
    row("669", "9", "Flabébé"),
  ];
  for (const name of ["Farfetch'd", "farfetchd", " Farfetch’d "]) {
    assert.equal(findTranslation(special, name, "9")?.name, "Farfetch’d");
  }
  assert.equal(findTranslation(special, "mr mime", "9")?.name, "Mr. Mime");
  assert.equal(findTranslation(special, "Flabebe", "9")?.name, "Flabébé");
  assert.equal(findTranslation(special, "...", "9"), undefined);
});

test("keeps gender signs and Japanese marks distinct", () => {
  const similar = [
    row("29", "9", "Nidoran♀"),
    row("32", "9", "Nidoran♂"),
    row("1", "1", "ハ"),
    row("2", "1", "バ"),
  ];
  assert.equal(findTranslation(similar, "nidoran ♂️", "9")?.name, "Nidoran♂");
  assert.equal(findTranslation(similar, "バ", "1")?.name, "バ");
});

test("suggests exact matches first, then names starting with the text", () => {
  const ordered = ["Dewmew", "Mewtwo", "Mew"].map((n, i) =>
    row(`${i}`, "9", n),
  );
  assert.deepEqual(
    getAutocompleteResponse(ordered, "mew").map((s) => s.name),
    ["Mew", "Mewtwo", "Dewmew"],
  );
});

test("defaults to the preferred language unless the name is already in it", () => {
  assert.equal(getDefaultTarget(pokemons, "Bulbasaur", "6"), "6");
  assert.equal(getDefaultTarget(pokemons, "bisasam", "6"), "9");
  assert.equal(getDefaultTarget(pokemons, "Missingno", "6"), "6");
});
