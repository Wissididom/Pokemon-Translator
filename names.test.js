import assert from "node:assert/strict";
import { test } from "node:test";
import {
  findTranslation,
  getAutocompleteResponse,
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
