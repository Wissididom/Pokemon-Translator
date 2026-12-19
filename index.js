import "dotenv/config";
import { Client, Events, GatewayIntentBits, MessageFlags } from "discord.js";
import csv2json from "convert-csv-to-json";
import { createEmbed } from "./embed.js";
import { languageForLocale } from "./languages.js";
import { getAutocompleteResponse } from "./names.js";

const bot = new Client({
  intents: [GatewayIntentBits.Guilds],
});

let lastPokemons = 0;
let pokemons = [];

const messages = {
  en: {
    unavailable:
      "The Pokemon data is currently unavailable. Please try again later.",
    notFound: "Your Pokemon couldn't be found!",
  },
  de: {
    unavailable:
      "Die Pokemon-Daten sind gerade nicht verfügbar. Bitte versuche es später erneut.",
    notFound: "Dein Pokemon konnte nicht gefunden werden!",
  },
};

async function getPokemonNames() {
  if (
    pokemons.length === 0 ||
    Date.now() - lastPokemons > 1000 * 60 * 60 * 24
  ) {
    // Older than a day
    try {
      // https://github.com/veekun/pokedex/blob/master/pokedex/data/csv/language_names.csv
      // https://github.com/PokeAPI/pokeapi/blob/master/data/v2/csv/pokemon_species_names.csv
      const res = await fetch(
        "https://github.com/PokeAPI/pokeapi/raw/master/data/v2/csv/pokemon_species_names.csv",
      );
      if (!res.ok) throw new Error("Failed to fetch Pokémon names");
      pokemons = csv2json
        .fieldDelimiter(",")
        .supportQuotedField(true)
        .csvStringToJson(await res.text());
      lastPokemons = Date.now();
    } catch (err) {
      console.error(`Error fetching Pokemon names: ${err}`);
    }
  }
}

function getResponse(name, locale) {
  const { unavailable, notFound } = messages[locale] ?? messages.en;
  if (pokemons.length === 0) return { content: unavailable };
  const embed = createEmbed(pokemons, name, languageForLocale(locale));
  return embed ? { embeds: [embed] } : { content: notFound };
}

bot.on(Events.ClientReady, () => {
  console.log(`Logged in as ${bot.user.tag}!`);
});
bot.on(Events.Error, (err) => console.error("Discord client error:", err));
bot.on(Events.InteractionCreate, async (interaction) => {
  try {
    await handleInteraction(interaction);
  } catch (err) {
    console.error("Error handling interaction:", err);
  }
});

async function handleInteraction(interaction) {
  if (interaction.isAutocomplete()) {
    await interaction.respond(
      getAutocompleteResponse(pokemons, interaction.options.getFocused()),
    );
  }
  if (interaction.isChatInputCommand()) {
    if (interaction.commandName === "translate") {
      await interaction.deferReply({
        flags: interaction.options.getBoolean("public")
          ? undefined
          : MessageFlags.Ephemeral,
      });
      const name = interaction.options.getString("pokemon");
      await interaction.editReply(getResponse(name, interaction.locale));
    }
  }
}

await getPokemonNames();
// Only downloads if the names are missing or older than a day
setInterval(getPokemonNames, 1000 * 60 * 10);
bot.login(process.env.TOKEN);
