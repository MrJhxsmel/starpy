import { EmbedBuilder, ColorResolvable } from "discord.js";
import { ConfigManager } from "../core/ConfigManager";

export class StarpyEmbed extends EmbedBuilder {
  constructor(cfg: ConfigManager, type: "primary" | "accent" | "success" | "error" = "primary") {
    super();
    const colors = cfg.config.appearance.colors;
    const selectedColor = (colors[type] || colors.primary) as ColorResolvable;

    this.setColor(selectedColor);

    if (cfg.config.appearance.footer?.text) {
      this.setFooter({ text: cfg.config.appearance.footer.text });
    }
    if (cfg.config.appearance.footer?.show_timestamp) {
      this.setTimestamp();
    }
  }

  public setLuxuryTitle(emoji: string, title: string): this {
    return this.setDescription(`### ${emoji} ${title}\n`);
  }

  public appendBody(content: string): this {
    const current = this.data.description || "";
    return this.setDescription(`${current}${content}`);
  }
}
