import { Client, SlashCommandBuilder, ChatInputCommandInteraction, ButtonInteraction, StringSelectMenuInteraction } from "discord.js";
import { ConfigManager } from "../core/ConfigManager";
import { Logger } from "../core/Logger";
import { StarpyEmbed } from "../structures/StarpyEmbed";
import { AutoUpdater } from "../core/AutoUpdater";
import { ErrorReporter } from "../core/ErrorReporter";

export interface StarpyCommand {
  data: SlashCommandBuilder | any;
  execute: (interaction: ChatInputCommandInteraction, api: StarpyAPI) => Promise<void>;
}

export interface StarpyButton {
  customId: string;
  execute: (interaction: ButtonInteraction, api: StarpyAPI) => Promise<void>;
}

export interface StarpySelectMenu {
  customId: string;
  execute: (interaction: StringSelectMenuInteraction, api: StarpyAPI) => Promise<void>;
}

export interface AddonManifest {
  name: string;
  version: string;
  author: string;
  description: string;
  main: string;
}

export class StarpyAPI {
  public client: Client;
  public config: ConfigManager;
  public updater: AutoUpdater;
  public reporter: ErrorReporter;
  public commands: Map<string, StarpyCommand> = new Map();
  public buttons: Map<string, StarpyButton> = new Map();
  public selectMenus: Map<string, StarpySelectMenu> = new Map();

  constructor(client: Client, config: ConfigManager, updater: AutoUpdater, reporter: ErrorReporter) {
    this.client = client;
    this.config = config;
    this.updater = updater;
    this.reporter = reporter;
  }

  public registerCommand(command: StarpyCommand) {
    this.commands.set(command.data.name, command);
  }

  public registerButton(button: StarpyButton) {
    this.buttons.set(button.customId, button);
  }

  public registerSelectMenu(menu: StarpySelectMenu) {
    this.selectMenus.set(menu.customId, menu);
  }

  public createEmbed(type: "primary" | "accent" | "success" | "error" = "primary"): StarpyEmbed {
    return new StarpyEmbed(this.config, type);
  }

  public log(module: string, message: string) {
    Logger.info(module, message);
  }
}
