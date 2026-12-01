import { Client, GatewayIntentBits, REST, Routes, Events, MessageFlags } from "discord.js";
import dotenv from "dotenv";
import { Logger } from "./core/Logger";
import { ConfigManager } from "./core/ConfigManager";
import { StarpyAPI } from "./sdk/StarpyAPI";
import { AddonLoader } from "./core/AddonLoader";
import { AutoUpdater } from "./core/AutoUpdater";
import { ErrorReporter } from "./core/ErrorReporter";

dotenv.config();

async function bootstrap() {
  Logger.banner();

  const configManager = new ConfigManager();
  const reporter = new ErrorReporter(configManager);
  const updater = new AutoUpdater(configManager);

  await updater.checkUpdates("1.0.0");

  const client = new Client({
    intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers]
  });

  const api = new StarpyAPI(client, configManager, updater, reporter);
  const addonLoader = new AddonLoader(api);

  await addonLoader.loadAddons();

  client.once(Events.ClientReady, async (readyClient) => {
    Logger.success("Gateway", `Conectado como ${readyClient.user.tag}`);

    const rest = new REST({ version: "10" }).setToken(process.env.DISCORD_TOKEN!);
    const commandsData = Array.from(api.commands.values()).map(cmd => cmd.data.toJSON());

    try {
      await rest.put(Routes.applicationCommands(process.env.CLIENT_ID!), { body: commandsData });
      Logger.success("Commands", `${commandsData.length} comandos slash sincronizados.`);
    } catch (error) {
      await reporter.report("SlashSync", error);
    }
  });

  client.on(Events.InteractionCreate, async (interaction) => {
    try {
      if (interaction.isChatInputCommand()) {
        const command = api.commands.get(interaction.commandName);
        if (command) await command.execute(interaction, api);
        return;
      }

      if (interaction.isButton()) {
        const button = api.buttons.get(interaction.customId);
        if (button) await button.execute(interaction, api);
        return;
      }

      if (interaction.isStringSelectMenu()) {
        const menu = api.selectMenus.get(interaction.customId);
        if (menu) await menu.execute(interaction, api);
        return;
      }
    } catch (error) {
      await reporter.report("Interaction", error);
      const errEmbed = api.createEmbed("error")
        .setLuxuryTitle(configManager.emojis.system.error, "Error del Sistema")
        .appendBody(`> ${configManager.t("system.command_error")}`);

      if (interaction.isRepliable()) {
        if (interaction.replied || interaction.deferred) {
          await interaction.followUp({ embeds: [errEmbed], flags: MessageFlags.Ephemeral });
        } else {
          await interaction.reply({ embeds: [errEmbed], flags: MessageFlags.Ephemeral });
        }
      }
    }
  });

  if (!process.env.DISCORD_TOKEN || process.env.DISCORD_TOKEN === "TU_TOKEN_AQUI") {
    Logger.warn("Auth", "Configura tu DISCORD_TOKEN y CLIENT_ID en el archivo .env antes de encender el bot.");
    return;
  }

  await client.login(process.env.DISCORD_TOKEN);
}

bootstrap();
