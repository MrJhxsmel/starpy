import chalk from "chalk";
import fs from "fs";
import path from "path";

export class Logger {
  private static logDir = path.join(process.cwd(), "logs");

  private static writeToFile(level: string, message: string) {
    if (!fs.existsSync(this.logDir)) fs.mkdirSync(this.logDir, { recursive: true });
    const timestamp = new Date().toISOString();
    const line = `[${timestamp}] [${level}] ${message}\n`;
    fs.appendFileSync(path.join(this.logDir, "starpy.log"), line);
  }

  static banner() {
    console.clear();
    console.log(chalk.hex("#D4AF37").bold(`
   ███████╗████████╗ █████╗ ██████╗ ██████╗ ██╗   ██╗
   ██╔════╝╚══██╔══╝██╔══██╗██╔══██╗██╔══██╗╚██╗ ██╔╝
   ███████╗   ██║   ███████║██████╔╝██████╔╝ ╚████╔╝ 
   ╚════██║   ██║   ██╔══██║██╔══██╗██╔═══╝   ╚██╔╝  
   ███████║   ██║   ██║  ██║██║  ██║██║        ██║   
   ╚══════╝   ╚═╝   ╚═╝  ╚═╝╚═╝  ╚═╝╚═╝        ╚═╝   
    `));
    console.log(chalk.gray("   ─────────────────────────────────────────────────"));
    console.log(chalk.white("   Starpy Core v1.0.0  •  Arquitectura Modular"));
    console.log(chalk.gray("   ─────────────────────────────────────────────────\n"));
  }

  static info(module: string, message: string) {
    console.log(`${chalk.hex("#D4AF37")("✦")} ${chalk.bold.white(`[${module}]`)} ${chalk.gray(message)}`);
    this.writeToFile("INFO", `[${module}] ${message}`);
  }

  static success(module: string, message: string) {
    console.log(`${chalk.green("✔")} ${chalk.bold.white(`[${module}]`)} ${chalk.green(message)}`);
    this.writeToFile("SUCCESS", `[${module}] ${message}`);
  }

  static warn(module: string, message: string) {
    console.log(`${chalk.yellow("⚠")} ${chalk.bold.white(`[${module}]`)} ${chalk.yellow(message)}`);
    this.writeToFile("WARN", `[${module}] ${message}`);
  }

  static error(module: string, message: string, err?: unknown) {
    console.log(`${chalk.red("✖")} ${chalk.bold.white(`[${module}]`)} ${chalk.red(message)}`);
    if (err) console.error(chalk.dim(err));
    this.writeToFile("ERROR", `[${module}] ${message} ${err ? JSON.stringify(err) : ""}`);
  }
}
