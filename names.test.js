import assert from "node:assert/strict";
import { test } from "node:test";
import { findNames, getAutocompleteResponse, normalizeName } from "./names.js";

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

test("finds the names in all languages, ignoring case", () => {
  assert.deepEqual(findNames(pokemons, "bisasam"), {
    id: "1",
    names: { 5: "Bulbizarre", 6: "Bisasam", 9: "Bulbasaur" },
  });
});

test("returns undefined for unknown names", () => {
  assert.equal(findNames(pokemons, "Missingno"), undefined);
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
    assert.equal(findNames(special, name)?.names[9], "Farfetch’d");
  }
  assert.equal(findNames(special, "mr mime")?.names[9], "Mr. Mime");
  assert.equal(findNames(special, "Flabebe")?.names[9], "Flabébé");
  assert.equal(findNames(special, "..."), undefined);
});

test("keeps gender signs and Japanese marks distinct", () => {
  const similar = [
    row("29", "9", "Nidoran♀"),
    row("32", "9", "Nidoran♂"),
    row("1", "1", "ハ"),
    row("2", "1", "バ"),
  ];
  assert.equal(findNames(similar, "nidoran ♂️")?.names[9], "Nidoran♂");
  assert.equal(findNames(similar, "バ")?.names[1], "バ");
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
