import { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, StringSelectMenuBuilder, StringSelectMenuOptionBuilder, PermissionFlagsBits, MessageFlags } from "discord.js";
import { StarpyAPI } from "../../src/sdk/StarpyAPI";

export async function setup(api: StarpyAPI) {
  api.registerCommand({
    data: new SlashCommandBuilder()
      .setName("starpy")
      .setDescription("Panel de control, idiomas, respaldos y configuración de Starpy")
      .addSubcommand(sub => sub.setName("panel").setDescription("Abre el panel principal de Starpy"))
      .addSubcommand(sub => sub.setName("reload").setDescription("Recarga config.yml, emojis e idiomas sin reiniciar"))
      .addSubcommand(sub => sub.setName("backup").setDescription("Crea un respaldo instantáneo de toda la configuración")),
    async execute(interaction, api) {
      const sub = interaction.options.getSubcommand();
      const emojis = api.config.emojis?.system || { crown: "♛", arrow_right: "›", settings: "⚙", success: "✦", error: "✖" };
      const btnEmojis = api.config.emojis?.buttons || { docs: "📖", backup: "💾" };

      if (sub === "reload" || sub === "backup") {
        if (!interaction.memberPermissions?.has(PermissionFlagsBits.Administrator)) {
          const noPerm = api.createEmbed("error")
            .setLuxuryTitle(emojis.error, "Acceso Denegado")
            .appendBody(`> ${api.config.t("system.no_permission")}`);
          await interaction.reply({ embeds: [noPerm], flags: MessageFlags.Ephemeral });
          return;
        }

        if (sub === "reload") {
          api.config.loadAll();
          const reloadedEmbed = api.createEmbed("success")
            .setLuxuryTitle(emojis.success, "Hot-Reload Completado")
            .appendBody(`> ${api.config.t("system.reloaded")}`);
          await interaction.reply({ embeds: [reloadedEmbed], flags: MessageFlags.Ephemeral });
          return;
        }

        if (sub === "backup") {
          const backupPath = api.updater.createBackup();
          const backupEmbed = api.createEmbed("success")
            .setLuxuryTitle(emojis.success, "Respaldo Generado")
            .appendBody(`> Copia de seguridad almacenada correctamente en:\n${emojis.arrow_right} \`${backupPath}\``);
          await interaction.reply({ embeds: [backupEmbed], flags: MessageFlags.Ephemeral });
          return;
        }
      }

      const activeLang = (api.config.config?.bot?.language || "es").toUpperCase();
      const ping = Math.max(0, api.client.ws.ping || 0);

      const embed = api.createEmbed("primary")
        .setLuxuryTitle(emojis.crown, api.config.t("panel.title"))
        .appendBody(
          `> ${api.config.t("panel.welcome")}\n\n` +
          `${emojis.arrow_right} **Estado:** \`${api.config.t("panel.status")}\`\n` +
          `${emojis.arrow_right} **Idioma Activo:** \`${activeLang}\`\n` +
          `${emojis.arrow_right} **Módulos Activos:** \`${api.commands.size}\`\n` +
          `${emojis.arrow_right} **Latencia API:** \`${ping}ms\``
        );

      const langMenu = new StringSelectMenuBuilder()
        .setCustomId("starpy_lang_select")
        .setPlaceholder("Seleccionar idioma / Select language (8 disponibles)")
        .addOptions(
          new StringSelectMenuOptionBuilder().setLabel("Español (ES)").setValue("es").setDescription("Idioma predeterminado en español"),
          new StringSelectMenuOptionBuilder().setLabel("English (EN)").setValue("en").setDescription("Default English language"),
          new StringSelectMenuOptionBuilder().setLabel("Français (FR)").setValue("fr").setDescription("Langue française"),
          new StringSelectMenuOptionBuilder().setLabel("Deutsch (DE)").setValue("de").setDescription("Deutsche Sprache"),
          new StringSelectMenuOptionBuilder().setLabel("Português (PT)").setValue("pt").setDescription("Idioma português"),
          new StringSelectMenuOptionBuilder().setLabel("Italiano (IT)").setValue("it").setDescription("Lingua italiana"),
          new StringSelectMenuOptionBuilder().setLabel("Русский (RU)").setValue("ru").setDescription("Русский язык"),
          new StringSelectMenuOptionBuilder().setLabel("日本語 (JA)").setValue("ja").setDescription("日本語パッケージ")
        );

      const menuRow = new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(langMenu);
      const btnRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
        new ButtonBuilder()
          .setCustomId("starpy_docs")
          .setLabel("Documentación")
          .setStyle(ButtonStyle.Secondary)
          .setEmoji(btnEmojis.docs),
        new ButtonBuilder()
          .setCustomId("starpy_quick_backup")
          .setLabel("Crear Backup")
          .setStyle(ButtonStyle.Secondary)
          .setEmoji(btnEmojis.backup)
      );

      await interaction.reply({ embeds: [embed], components: [menuRow, btnRow] });
    }
  });

  api.registerSelectMenu({
    customId: "starpy_lang_select",
    async execute(interaction, api) {
      const emojis = api.config.emojis?.system || { success: "✦", error: "✖" };
      if (!interaction.memberPermissions?.has(PermissionFlagsBits.Administrator)) {
        const noPerm = api.createEmbed("error")
          .setLuxuryTitle(emojis.error, "Acceso Denegado")
          .appendBody(`> ${api.config.t("system.no_permission")}`);
        await interaction.reply({ embeds: [noPerm], flags: MessageFlags.Ephemeral });
        return;
      }

      const selectedLang = interaction.values[0];
      api.config.setLanguage(selectedLang);

      const updatedEmbed = api.createEmbed("success")
        .setLuxuryTitle(emojis.success, api.config.t("panel.title"))
        .appendBody(`> ${api.config.t("system.language_changed")}`);

      await interaction.update({ embeds: [updatedEmbed] });
    }
  });

  api.registerButton({
    customId: "starpy_docs",
    async execute(interaction, api) {
      const emojis = api.config.emojis?.system || { settings: "⚙", arrow_right: "›" };
      const docsEmbed = api.createEmbed("accent")
        .setLuxuryTitle(emojis.settings, "Documentación & Arquitectura • Starpy")
        .appendBody(
          `> Guía rápida del sistema modular y configuración.\n\n` +
          `${emojis.arrow_right} **Configuración:** Edita \`config/config.yml\` y usa \`/starpy reload\`\n` +
          `${emojis.arrow_right} **Addons:** Instala plugins en la carpeta \`/addons\`\n` +
          `${emojis.arrow_right} **Backups:** Usa \`/starpy backup\` o el botón del panel\n` +
          `${emojis.arrow_right} **Idiomas:** 8 paquetes activos en \`/locales\``
        );

      await interaction.reply({ embeds: [docsEmbed], flags: MessageFlags.Ephemeral });
    }
  });

  api.registerButton({
    customId: "starpy_quick_backup",
    async execute(interaction, api) {
      const emojis = api.config.emojis?.system || { success: "✦", error: "✖" };
      if (!interaction.memberPermissions?.has(PermissionFlagsBits.Administrator)) {
        const noPerm = api.createEmbed("error")
          .setLuxuryTitle(emojis.error, "Acceso Denegado")
          .appendBody(`> ${api.config.t("system.no_permission")}`);
        await interaction.reply({ embeds: [noPerm], flags: MessageFlags.Ephemeral });
        return;
      }

      const backupPath = api.updater.createBackup();
      const backupEmbed = api.createEmbed("success")
        .setLuxuryTitle(emojis.success, "Respaldo Generado")
        .appendBody(`> Copia de seguridad guardada en \`${backupPath}\``);

      await interaction.reply({ embeds: [backupEmbed], flags: MessageFlags.Ephemeral });
    }
  });
}
