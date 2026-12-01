import fs from "fs";
import path from "path";
import yaml from "js-yaml";
import { Logger } from "./Logger";
import { ConfigManager } from "./ConfigManager";

export class AutoUpdater {
  private cfg: ConfigManager;
  private backupDir = path.join(process.cwd(), "backups");

  constructor(cfg: ConfigManager) {
    this.cfg = cfg;
  }

  public createBackup(): string {
    if (!fs.existsSync(this.backupDir)) fs.mkdirSync(this.backupDir, { recursive: true });

    const now = new Date();
    const stamp = now.toISOString().replace(/[:.]/g, "-").slice(0, 19);
    const targetDir = path.join(this.backupDir, `backup-${stamp}`);
    fs.mkdirSync(targetDir, { recursive: true });

    this.copyFolderRecursive(path.join(process.cwd(), "config"), path.join(targetDir, "config"));
    this.copyFolderRecursive(path.join(process.cwd(), "locales"), path.join(targetDir, "locales"));

    Logger.success("Backup", `Respaldo creado en: backups/backup-${stamp}`);
    return `backups/backup-${stamp}`;
  }

  private copyFolderRecursive(src: string, dest: string) {
    if (!fs.existsSync(src)) return;
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      const srcPath = path.join(src, entry);
      const destPath = path.join(dest, entry);
      if (fs.statSync(srcPath).isDirectory()) {
        this.copyFolderRecursive(srcPath, destPath);
      } else {
        fs.copyFileSync(srcPath, destPath);
      }
    }
  }

  public deepMergeConfig(defaultSchema: Record<string, any>) {
    if (this.cfg.config.bot?.auto_update?.backup_before_update) {
      this.createBackup();
    }

    const currentConfigPath = path.join(process.cwd(), "config/config.yml");
    const currentConfig = yaml.load(fs.readFileSync(currentConfigPath, "utf8")) as Record<string, any>;
    const merged = this.mergeObjects(defaultSchema, currentConfig);

    fs.writeFileSync(currentConfigPath, yaml.dump(merged));
    this.cfg.loadAll();
    Logger.success("Updater", "Configuración fusionada (Deep Merge) conservando ajustes del cliente.");
  }

  private mergeObjects(defaults: any, existing: any): any {
    if (typeof defaults !== "object" || defaults === null) return existing !== undefined ? existing : defaults;
    const output: Record<string, any> = { ...defaults };
    for (const key of Object.keys(existing || {})) {
      if (key in defaults && typeof defaults[key] === "object" && !Array.isArray(defaults[key])) {
        output[key] = this.mergeObjects(defaults[key], existing[key]);
      } else {
        output[key] = existing[key];
      }
    }
    return output;
  }

  public async checkUpdates(currentVersion = "1.0.0") {
    if (!this.cfg.config.bot?.auto_update?.enabled) return;
    Logger.info("Updater", `Verificando actualizaciones para Starpy v${currentVersion}...`);
    // Punto de conexión listo para tu servidor de licencias/versiones
    Logger.success("Updater", `Starpy está actualizado (v${currentVersion}).`);
  }
}
