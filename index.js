import "dotenv/config";
import {
  Client,
  Events,
  GatewayIntentBits,
  MessageFlags,
  Partials,
} from "discord.js";
import csv2json from "convert-csv-to-json";

const bot = new Client({
  intents: [GatewayIntentBits.Guilds],
  partials: [
    Partials.User,
    Partials.Channel,
    Partials.GuildMember,
    Partials.Message,
    Partials.Reaction,
  ],
});

let lastPokemons = 0;
let pokemons = [];

const messages = {
  notFound: {
    1: "あなたのポケモンは見つかりませんでした!",
    2: "Anata no pokemon wa mitsukarimasendeshita!",
    3: "당신의 포켓몬을 찾을 수 없습니다!",
    4: "找不到你的寶可夢！",
    5: "Ton Pokemon n'a pas pu être trouvé !",
    6: "Dein Pokemon konnte nicht gefunden werden!",
    7: "¡Tu Pokemon no ha podido ser encontrado!",
    8: "Il tuo Pokemon non è stato trovato!",
    12: "找不到你的宝可梦！",
    14: "¡No se pudo encontrar tu Pokemon!",
    9: "Your Pokemon couldn't be found!", // default
  },
  found: {
    1: (name) => `あなたのポケモンの日本語名は **${name}** です。`,
    2: (name) => `Anata no pokemon no nihongo-mei wa **${name}** desu.`,
    3: (name) => `포켓몬의 한국 이름은 **${name}**입니다.`,
    4: (name) => `你的寶可夢的繁體中文名稱是 **${name}** 。`,
    5: (name) => `Le nom français de votre pokémon est **${name}**.`,
    6: (name) => `Der deutsche Name deines Pokemons lautet **${name}**.`,
    7: (name) => `El nombre en español de tu pokemon es **${name}**.`,
    8: (name) => `Il nome italiano del tuo pokemon è **${name}**.`,
    12: (name) => `你的宝可梦的简体中文名称是 **${name}** 。`,
    14: (name) =>
      `El nombre de tu pokemon en español latinoamericano es **${name}**.`,
    9: (name) => `The english name of your pokemon is **${name}**.`,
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

function getResponse(name, target = "9" /*English*/) {
  const lang = String(target);
  const baseMsg = messages.notFound[lang] || messages.notFound[9];
  const match = pokemons.find(
    (p) => p.name.toLowerCase() === name.toLowerCase(),
  );
  if (!match) return baseMsg;
  const translation = pokemons.find(
    (p) =>
      p.pokemon_species_id === match.pokemon_species_id &&
      p.local_language_id == lang,
  );
  if (!translation) return baseMsg;
  return (messages.found[lang] || messages.found[9])(translation.name);
}

function getAutocompleteResponse(entered) {
  const lower = entered.toLowerCase();
  const seen = new Set();
  return pokemons
    .filter((p) => p.name.toLowerCase().includes(lower))
    .filter((p) => !seen.has(p.name) && seen.add(p.name))
    .slice(0, 25)
    .map((p) => ({ name: p.name, value: p.name }));
}

function normalizeName(name) {
  return name
    .replace(/\s+/g, " ")
    .replace(/:female_sign:| ♀️|♀️/g, "♀")
    .replace(/:male_sign:| ♂️|♂️/g, "♂");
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
      getAutocompleteResponse(interaction.options.getFocused()),
    );
  }
  if (interaction.isChatInputCommand() || interaction.isCommand()) {
    if (["uebersetzen", "translate"].includes(interaction.commandName)) {
      await interaction.deferReply({
        flags: interaction.options.getBoolean("public")
          ? undefined
          : MessageFlags.Ephemeral,
      });
      const name = normalizeName(interaction.options.getString("pokemon"));
      const target = interaction.options.getString("target") || "9";
      await interaction.editReply({
        content: getResponse(name, target),
      });
    }
  }
}

await getPokemonNames();
// Only downloads if the names are missing or older than a day
setInterval(getPokemonNames, 1000 * 60 * 10);
bot.login(process.env.TOKEN);
