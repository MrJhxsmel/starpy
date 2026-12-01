import fs from "fs";
import path from "path";
import yaml from "js-yaml";
import { GuildMember, User } from "discord.js";
import { Logger } from "./Logger";

export class ConfigManager {
  public config: any;
  public emojis: any;
  public embeds: any;
  public locale: any;

  constructor() {
    this.loadAll();
  }

  public loadAll() {
    try {
      this.config = yaml.load(fs.readFileSync(path.join(process.cwd(), "config/config.yml"), "utf8"));
      this.emojis = yaml.load(fs.readFileSync(path.join(process.cwd(), "config/emojis.yml"), "utf8"));
      this.embeds = yaml.load(fs.readFileSync(path.join(process.cwd(), "config/embeds.yml"), "utf8"));
      
      const lang = this.config.bot.language || "es";
      const localePath = path.join(process.cwd(), `locales/${lang}.yml`);
      this.locale = yaml.load(fs.readFileSync(localePath, "utf8"));
      
      Logger.success("Config", `Configuracion, embeds, emojis e idioma (${lang.toUpperCase()}) cargados.`);
    } catch (error) {
      Logger.error("Config", "Error al leer archivos YAML. Verifica la sintaxis.", error);
    }
  }

  public setLanguage(langCode: string): boolean {
    const localePath = path.join(process.cwd(), `locales/${langCode}.yml`);
    if (!fs.existsSync(localePath)) return false;

    this.config.bot.language = langCode;
    fs.writeFileSync(path.join(process.cwd(), "config/config.yml"), yaml.dump(this.config));
    this.locale = yaml.load(fs.readFileSync(localePath, "utf8"));
    Logger.info("Config", `Idioma cambiado en vivo a: ${langCode.toUpperCase()}`);
    return true;
  }

  public parsePlaceholders(text: string, vars: Record<string, string | number> = {}, member?: GuildMember | null, user?: User): string {
    let result = text
      .replace(/{bot\.name}/g, this.config.bot?.name || "Starpy")
      .replace(/{arrow}/g, this.emojis?.system?.arrow_right || "›");

    const targetUser = member?.user || user;
    if (targetUser) {
      result = result
        .replace(/{user\.mention}/g, `<@${targetUser.id}>`)
        .replace(/{user\.tag}/g, targetUser.tag)
        .replace(/{user\.id}/g, targetUser.id);
    }

    if (member?.guild) {
      result = result
        .replace(/{server\.name}/g, member.guild.name)
        .replace(/{server\.members}/g, String(member.guild.memberCount));
    }

    for (const [k, v] of Object.entries(vars)) {
      result = result.replace(new RegExp(`{${k}}`, "g"), String(v));
    }
    return result;
  }

  public t(key: string, placeholders: Record<string, string> = {}): string {
    const keys = key.split(".");
    let value = this.locale;
    for (const k of keys) value = value?.[k];
    if (typeof value !== "string") return key;
    return this.parsePlaceholders(value, placeholders);
  }
}
