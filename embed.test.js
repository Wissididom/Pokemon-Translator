import assert from "node:assert/strict";
import { test } from "node:test";
import { createEmbed } from "./embed.js";

const row = (id, lang, name) => ({
  pokemon_species_id: id,
  local_language_id: lang,
  name,
});
const pokemons = [
  row("1", "6", "Bisasam"),
  row("1", "7", "Bulbasaur"),
  row("1", "9", "Bulbasaur"),
  row("1", "14", "Bulbasaur"),
  row("2", "7", "Spain"),
  row("2", "9", "English"),
  row("2", "14", "Latin America"),
];
const labels = (embed) => embed.fields.map((field) => field.name);

test("uses the title language and falls back to English", () => {
  assert.equal(createEmbed(pokemons, "bulbasaur", "6").title, "#1 Bisasam");
  assert.equal(createEmbed(pokemons, "bisasam", "5").title, "#1 Bulbasaur");
});

test("combines the Spanish names only if they are the same", () => {
  assert.deepEqual(labels(createEmbed(pokemons, "Bisasam", "9")), [
    "Deutsch",
    "Español",
    "English",
  ]);
  assert.deepEqual(labels(createEmbed(pokemons, "English", "9")), [
    "Español",
    "Español (Latinoamérica)",
    "English",
  ]);
});

test("returns undefined for unknown names", () => {
  assert.equal(createEmbed(pokemons, "Missingno", "9"), undefined);
});
