import fs from "fs";
import path from "path";
import { StarpyAPI, AddonManifest } from "../sdk/StarpyAPI";
import { Logger } from "./Logger";

export class AddonLoader {
  private api: StarpyAPI;
  private addonsDir = path.join(process.cwd(), "addons");

  constructor(api: StarpyAPI) {
    this.api = api;
  }

  public async loadAddons() {
    if (!fs.existsSync(this.addonsDir)) return;

    const folders = fs.readdirSync(this.addonsDir);
    let loadedCount = 0;

    for (const folder of folders) {
      const folderPath = path.join(this.addonsDir, folder);
      const manifestPath = path.join(folderPath, "manifest.json");

      if (!fs.statSync(folderPath).isDirectory() || !fs.existsSync(manifestPath)) continue;

      try {
        const manifest: AddonManifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
        const entryFile = path.join(folderPath, manifest.main);

        const addonModule = await import(entryFile);
        if (typeof addonModule.setup === "function") {
          await addonModule.setup(this.api);
          loadedCount++;
          Logger.success("Addons", `Módulo cargado: ${manifest.name} v${manifest.version} por ${manifest.author}`);
        }
      } catch (error) {
        Logger.error("Addons", `Fallo al cargar el addon en "${folder}"`, error);
      }
    }

    Logger.info("Addons", `Total de módulos activos: ${loadedCount}`);
  }
}
