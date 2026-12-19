# Pokemon-Translator

A Discord bot that translates Pokémon names between languages. Enter a name in any supported language and the bot replies with its names in all of them.

The names come from [PokeAPI](https://github.com/PokeAPI/pokeapi/blob/master/data/v2/csv/pokemon_species_names.csv) and are downloaded when the bot starts and refreshed daily, so it needs internet access but no database.

## Usage

The bot provides one slash command, `/translate` (shown as `/uebersetzen` in German Discord clients):

| Option    | German name   | Required | Description                                                             |
| --------- | ------------- | -------- | ----------------------------------------------------------------------- |
| `pokemon` | `pokemon`     | yes      | The name to translate, in any language. Suggestions appear as you type. |
| `public`  | `oeffentlich` | no       | Whether others can see the reply. Defaults to only you.                 |

For example, `/translate pokemon:Bisasam` shows the Pokédex number, a picture and the names in Japanese, Rōmaji, Korean, Chinese (traditional and simplified), French, German, Spanish, Italian and English. The Latin American Spanish name is listed separately if it differs.

The title uses the name in your Discord language if it is available, and the English name otherwise. Error messages are in German or English.

The command works in servers and direct messages, and the bot can be installed to a server or to a user account.

## Setup

You need:

- A current LTS version of [Node.js](https://nodejs.org/)
- [pnpm](https://pnpm.io/)
- A Discord application with a bot token, from the [Discord Developer Portal](https://discord.com/developers/applications)

1. Clone the repository and install the dependencies:

   ```sh
   git clone https://github.com/Wissididom/Pokemon-Translator.git
   cd Pokemon-Translator
   pnpm install
   ```

2. Copy `example.env` to `.env` and replace the placeholder with your bot token:

   ```sh
   TOKEN=your-bot-token
   ```

3. Register the slash command with Discord. Repeat this only when the command definition in `setupCommands.js` changes:

   ```sh
   pnpm setup-commands
   ```

   This replaces all global commands of the application.

4. Start the bot:

   ```sh
   pnpm start
   ```

5. Install the bot using the install link from the Developer Portal. Server installs need the `applications.commands` scope.

## Docker

Images are published to `ghcr.io/wissididom/pokemon-translator` on every push to `main`. With the `.env` file in place and the slash command registered, start the bot with:

```sh
docker compose up -d
```

Each image is also tagged with the full hash of its commit. To go back to an earlier version, add that tag to the image name in `docker-compose.yml`, for example `ghcr.io/wissididom/pokemon-translator:<commit-hash>`.

## Development

| Command             | Description                             |
| ------------------- | --------------------------------------- |
| `pnpm test`         | Run the tests                           |
| `pnpm format`       | Format all files with Prettier          |
| `pnpm check-format` | Check formatting without changing files |

| File               | Purpose                                                       |
| ------------------ | ------------------------------------------------------------- |
| `index.js`         | The bot: loads the names and handles commands and suggestions |
| `embed.js`         | Builds the reply with all names                               |
| `languages.js`     | Lists the supported languages                                 |
| `names.js`         | Looks up names and suggestions                                |
| `setupCommands.js` | Registers the slash command with Discord                      |

## License

[MIT](LICENSE)
