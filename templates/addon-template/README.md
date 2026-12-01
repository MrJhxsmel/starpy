# Plantilla Oficial de Desarrollo • Starpy SDK

## Como crear un Addon
1. Copia esta carpeta dentro de `/addons/mi-addon`.
2. Edita `manifest.json` con el nombre, version y autor de tu plugin.
3. Usa `api.registerCommand()`, `api.registerButton()` y `api.registerSelectMenu()` dentro de `setup(api)`.
4. Usa `api.createEmbed("primary" | "accent" | "success" | "error")` para mantener la interfaz unificada.
