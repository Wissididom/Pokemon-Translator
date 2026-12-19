import "dotenv/config";
import { Client, Events, GatewayIntentBits, MessageFlags } from "discord.js";
import csv2json from "convert-csv-to-json";
import { languageForLocale, languages } from "./languages.js";
import {
  findTranslation,
  getAutocompleteResponse,
  getDefaultTarget,
  normalizeName,
} from "./names.js";

const bot = new Client({
  intents: [GatewayIntentBits.Guilds],
});

let lastPokemons = 0;
let pokemons = [];

const messages = {
  unavailable: {
    1: "ポケモンのデータは現在利用できません。しばらくしてからもう一度お試しください。",
    2: "Pokemon no deeta wa genzai riyou dekimasen. Shibaraku shite kara mou ichido otameshi kudasai.",
    3: "현재 포켓몬 데이터를 사용할 수 없습니다. 나중에 다시 시도해 주세요.",
    4: "目前無法取得寶可夢資料，請稍後再試。",
    5: "Les données des Pokemon sont actuellement indisponibles. Réessaie plus tard.",
    6: "Die Pokemon-Daten sind gerade nicht verfügbar. Bitte versuche es später erneut.",
    7: "Los datos de los Pokemon no están disponibles en este momento. Inténtalo de nuevo más tarde.",
    8: "I dati dei Pokemon non sono al momento disponibili. Riprova più tardi.",
    12: "目前无法获取宝可梦数据，请稍后再试。",
    14: "Los datos de los Pokemon no están disponibles en este momento. Inténtalo de nuevo más tarde.",
    9: "The Pokemon data is currently unavailable. Please try again later.", // default
  },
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
  if (pokemons.length === 0)
    return messages.unavailable[lang] || messages.unavailable[9];
  const baseMsg = messages.notFound[lang] || messages.notFound[9];
  const translation = findTranslation(pokemons, name, lang);
  if (!translation) return baseMsg;
  return (messages.found[lang] || messages.found[9])(translation.name);
}

function getAllLanguagesEmbed(name, titleLanguage) {
  const title = findTranslation(pokemons, name, titleLanguage);
  if (!title) return undefined;
  const id = title.pokemon_species_id;
  return {
    title: `#${id} ${title.name}`,
    thumbnail: {
      url: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`,
    },
    fields: languages.map((language) => ({
      name: language.label,
      value: findTranslation(pokemons, name, language.id)?.name ?? "–",
      inline: true,
    })),
  };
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
      const name = normalizeName(interaction.options.getString("pokemon"));
      const userLanguage = languageForLocale(interaction.locale);
      const target = interaction.options.getString("target");
      if (target === "all") {
        const embed = getAllLanguagesEmbed(name, userLanguage);
        await interaction.editReply(
          embed
            ? { embeds: [embed] }
            : { content: getResponse(name, userLanguage) },
        );
        return;
      }
      await interaction.editReply({
        content: getResponse(
          name,
          target || getDefaultTarget(pokemons, name, userLanguage),
        ),
      });
    }
  }
}

await getPokemonNames();
// Only downloads if the names are missing or older than a day
setInterval(getPokemonNames, 1000 * 60 * 10);
bot.login(process.env.TOKEN);
