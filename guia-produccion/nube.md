# Trabajar en la nube (sin la PC prendida)

Repositorio: **github.com/Matifernandezar/Videos-nutrici-n** (privado). Es la copia principal del proyecto.

## Cómo funciona
1. Abrís una **sesión de Claude Code en la nube** con este repositorio: desde la pestaña **Code** de la app de Claude en el celular, desde **claude.ai/code** o desde la app de escritorio eligiendo un entorno **Cloud**. La sesión sigue aunque cierres la app o apagues la PC.
2. Claude investiga, escribe gancho y guion, y **te pide OK** antes de gastar créditos de voz.
3. Genera la voz con la API de ElevenLabs (la clave es un secreto de red del entorno: la sesión nunca la ve), sincroniza los subtítulos y revisa los cuadros.
4. Marca el video como listo (`node scripts/entregar.mjs <video>`) y hace push. **GitHub Actions** renderiza el MP4 y lo deja en **Releases** del repositorio con el título y la descripción para YouTube.
5. Lo descargás desde `github.com/Matifernandezar/Videos-nutrici-n/releases` (o la app de GitHub) y lo subís vos. Nada se publica solo.

## Configurar el entorno (una sola vez, ~5 minutos, desde la web)
En **claude.ai/code**, debajo del cuadro de mensaje, abrí el selector de entorno → **New environment** (o el ícono de ajustes de uno existente):

1. **Name**: `Videos nutrición`
2. **Network access**: **Trusted** (el que viene). Alcanza: npm y Google Storage (de donde Remotion baja su navegador) están en la lista, y ElevenLabs queda habilitado por el secreto del paso 6.
3. **Environment variables** (para que los renders largos no se corten):
   ```
   BASH_DEFAULT_TIMEOUT_MS=600000
   BASH_MAX_TIMEOUT_MS=1800000
   ```
4. **Setup script** (instala las librerías de Linux que necesita el navegador; queda en caché):
   ```bash
   #!/bin/bash
   apt-get update -qq && apt-get install -y -qq libnss3 libdbus-1-3 libatk1.0-0 libasound2t64 libxrandr2 libxkbcommon-dev libxfixes3 libxcomposite1 libxdamage1 libgbm-dev libcups2 libcairo2 libpango-1.0-0 libatk-bridge2.0-0 || true
   ```
5. **Add environment** / **Save changes**.
6. Volvé a abrir el entorno → sección **Network secrets** → **Add secret**:
   - **Secret type**: Bearer (el que viene)
   - **Name**: `ElevenLabs`
   - **Allowed websites**: `api.elevenlabs.io`
   - **Custom headers**: cambiá el nombre `Authorization` por `xi-api-key`, **borrá el prefijo** `Bearer` y pegá tu clave de ElevenLabs en **Value**.
   - **Add**. La clave no se puede volver a ver ni la ve Claude; para cambiarla, borrás el secreto y lo agregás de nuevo.

Las dependencias de npm y el navegador de Remotion los instala solo el hook de inicio del repositorio (`.claude/settings.json` → `scripts/preparar-nube.mjs`) en cada sesión nueva (1–2 minutos la primera vez).

## Primera sesión: probar que todo anda
Elegí el repositorio `Videos-nutrici-n` y el entorno `Videos nutrición`, y escribí:
> Probá el entorno de la nube: corré `node scripts/verificar-entorno.mjs`, `node scripts/voces.mjs malena` y `node scripts/prueba-render.mjs`, y decime qué funciona.

- `voces.mjs` busca la voz del canal ("Malena Tango - Storyteller") en tu cuenta sin gastar créditos: si responde 401, el secreto del paso 6 no quedó bien.
- `prueba-render.mjs` renderiza los 3 s de prueba dentro de la sesión.

## Para cada video
> Hacé un Short sobre **<tema>** con la skill producir-videos-nutricion. Antes de generar la voz mostrame gancho, guion y fuentes.

Cuando aprobás el guion, Claude sigue solo hasta dejar el MP4 en Releases y te pasa el enlace. Podés cerrar la app y volver después: la sesión sigue en la nube.
Al final abre un pull request de su rama a `main`: aprobalo (Merge) para que la próxima sesión vea el video y la voz guardada.

## Render sin Claude (opcional)
Pestaña **Actions** del repositorio → **Renderizar y entregar** → **Run workflow**:
- `video` vacío: renderiza todos los videos marcados para entrega que todavía no tienen release.
- `video` = `prueba`: render de prueba de 3 s.
- `rehacer`: vuelve a renderizar aunque ya exista la entrega.

## Costos y límites
- **Sesiones de Claude Code en la nube**: incluidas en tu plan; cuentan para tus límites de uso. Máquina de 4 núcleos y 16 GB.
- **GitHub Actions**: 2.000 minutos gratis por mes en repositorios privados. En la prueba (6/11/2026) un video de 19 s tardó menos de 2 minutos en total; un Short de 55 s debería usar unos 4–5 minutos (del orden de 400 Shorts por mes sin pagar). Los tiempos reales quedan en la pestaña Actions.
- **Releases**: los MP4 no ocupan lugar en el repositorio; cada archivo puede pesar hasta 2 GB.
- **ElevenLabs**: los mismos créditos que antes; la narración se reutiliza si el texto no cambió.

## Si algo falla
| Síntoma | Qué hacer |
|---|---|
| `voces.mjs` o `narrar-api.mjs` responden 401 | Revisar el secreto del paso 6 (host `api.elevenlabs.io`, encabezado `xi-api-key`, sin prefijo). |
| El mensaje de inicio dice "FALTAN librerías" | Revisar el setup script del paso 4; mientras tanto Claude puede correr `node scripts/preparar-nube.mjs`. |
| El render de Actions falla | En el run fallido, la sección **Artifacts** trae `qa-y-registros` con los cuadros; pedirle a Claude que lo revise. |
| "entrega.json no coincide" | Cambió el video después de marcarlo: volver a correr `node scripts/entregar.mjs <video>` y hacer push. |

## Y la PC
Sigue funcionando igual (`INSTALAR-Y-PROBAR.cmd`, `PRODUCIR-VIDEO.cmd`), pero ya no hace falta para producir. Si querés tener la PC sincronizada con GitHub, cloná el repositorio con GitHub Desktop en otra carpeta y copiá ahí tu `.env.txt`.
