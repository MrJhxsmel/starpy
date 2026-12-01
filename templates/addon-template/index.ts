import { SlashCommandBuilder, MessageFlags } from "discord.js";
import { StarpyAPI } from "../../src/sdk/StarpyAPI";

export async function setup(api: StarpyAPI) {
  // 1. Registrar un Comando Slash
  api.registerCommand({
    data: new SlashCommandBuilder()
      .setName("ejemplo")
      .setDescription("Comando de plantilla oficial de Starpy"),

    async execute(interaction, api) {
      const emojis = api.config.emojis.system;

      // 2. Crear un Embed con la estetica oficial de Starpy
      const embed = api.createEmbed("primary")
        .setLuxuryTitle(emojis.sparkles, "Plugin de Ejemplo")
        .appendBody(
          api.config.parsePlaceholders(
            "> Hola {user.mention}, este addon funciona en **{server.name}**.",
            {},
            interaction.member as any,
            interaction.user
          )
        );

      await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
    }
  });
}
