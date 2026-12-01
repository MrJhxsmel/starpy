import fs from "fs";
import path from "path";
import { Logger } from "./Logger";
import { ConfigManager } from "./ConfigManager";

export class ErrorReporter {
  private cfg: ConfigManager;

  constructor(cfg: ConfigManager) {
    this.cfg = cfg;
    this.registerGlobalHandlers();
  }

  private registerGlobalHandlers() {
    process.on("unhandledRejection", (reason) => {
      this.report("UnhandledRejection", reason);
    });
    process.on("uncaughtException", (err) => {
      this.report("UncaughtException", err);
    });
  }

  public async report(context: string, error: unknown) {
    const errMessage = error instanceof Error ? error.stack || error.message : String(error);
    Logger.error(context, "Fallo detectado por ErrorReporter", errMessage);

    if (this.cfg.config.bot?.debug) {
      const debugLine = `[${new Date().toISOString()}] [${context}]\n${errMessage}\n----------------------------------------\n`;
      fs.appendFileSync(path.join(process.cwd(), "logs/debug.log"), debugLine);
    }

    const telemetry = this.cfg.config.telemetry;
    if (!telemetry?.error_reporting || !telemetry?.webhook_url) return;

    try {
      await fetch(telemetry.webhook_url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          embeds: [{
            title: `✖ Starpy Error Report • ${context}`,
            color: 0xE05252,
            description: `\`\`\`ts\n${errMessage.slice(0, 3800)}\n\`\`\``,
            footer: { text: `Starpy Telemetry • Node ${process.version}` },
            timestamp: new Date().toISOString()
          }]
        })
      });
    } catch {
      Logger.warn("Telemetry", "No se pudo enviar el reporte al webhook configurado.");
    }
  }
}
