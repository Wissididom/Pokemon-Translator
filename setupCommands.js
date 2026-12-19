import "dotenv/config";
import { REST, Routes, SlashCommandBuilder } from "discord.js";

const rest = new REST().setToken(process.env.TOKEN);

let commands = [
  new SlashCommandBuilder()
    .setName("translate")
    .setNameLocalizations({
      de: "uebersetzen",
    })
    .setDescription("Shows the name of a pokemon in all languages")
    .setDescriptionLocalizations({
      de: "Zeigt den Namen eines Pokemon in allen Sprachen",
    })
    .addStringOption((option) =>
      option
        .setName("pokemon")
        .setNameLocalizations({
          de: "pokemon",
        })
        .setDescription("The pokemon to translate")
        .setDescriptionLocalizations({
          de: "Das zu übersetzende Pokémon",
        })
        .setRequired(true)
        .setAutocomplete(true),
    )
    .addBooleanOption((option) =>
      option
        .setName("public")
        .setNameLocalizations({
          de: "oeffentlich",
        })
        .setDescription("Whether to have the response visible for others")
        .setDescriptionLocalizations({
          de: "Ob die Antwort für andere sichtbar sein soll",
        })
        .setRequired(false),
    ),
];

(async () => {
  try {
    console.log(
      `Started refreshing ${commands.length} application (/) commands.`,
    );
    for (let i = 0; i < commands.length; i++) {
      commands[i] = commands[i].toJSON();
      commands[i].integration_types = [
        0, // Guild Install
        1, // User Install
      ];
      commands[i].contexts = [
        0, // Guild
        1, // Bot DM
        2, // Private Channel
      ];
    }
    const userData = await rest.get(Routes.user());
    const userId = userData.id;
    const data = await rest.put(Routes.applicationCommands(userId), {
      body: commands,
    });
    console.log(
      `Successfully reloaded ${data.length} application (/) commands.`,
    );
  } catch (err) {
    console.error(err);
  }
})();
