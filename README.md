# Misión clasificada: Cumple de Cris 🎂

Invitación interactiva: tráiler, terminal de una IA rebelde, aventura RPG con decisiones, acertijo, minijuego y jefe final con quiz. Al final, el formulario abre WhatsApp con la respuesta ya escrita hacia tu número.

## Subirla a GitHub Pages (5 minutos)

1. Entra en github.com y pulsa **New repository**.
2. Ponle un nombre (por ejemplo `cumple`), déjalo en **Public** y pulsa **Create repository**.
3. Pulsa **uploading an existing file** y arrastra todos los archivos de esta carpeta (`index.html`, `style.css`, `game.js`, `config.js`, `.nojekyll`, `README.md`). Pulsa **Commit changes**.
4. Ve a **Settings → Pages**. En *Source* elige **Deploy from a branch**, rama **main**, carpeta **/ (root)** y pulsa **Save**.
5. Espera 1-2 minutos. Tu invitación estará en:
   `https://TU-USUARIO.github.io/cumple/`

> Si arrastras la carpeta y `.nojekyll` no aparece (es un archivo oculto), no pasa nada: la web funciona igual.

## Cambiar datos

Todo está en **`config.js`**. Puedes editarlo directamente en GitHub (abre el archivo, icono del lápiz, cambia y pulsa *Commit changes*). En 1 minuto se actualiza la web.

- **Lugar**: cuando lo sepas, pon `lugar: "Nombre del sitio, dirección"` y si quieres `lugarMapa: "https://maps.app.goo.gl/..."`.
- **Reparto**: nombres de amigos para los créditos del final, por ejemplo `reparto: ["Lucía como La Que Siempre Llega Tarde"]`.
- **Quiz**: 6 preguntas. Ahora son de broma y valen para cualquiera; cámbialas por preguntas reales sobre ti cuando quieras. `correcta` es la posición de la buena empezando en 0 (las opciones se barajan solas).
- **Minijuego**: `objetivo` (puntos) y `segundos`.

## Cómo te llegan las respuestas

Al enviar el formulario se abre WhatsApp con un mensaje como este hacia el 34609505192:

```
🎂 CUMPLE DE CRIS · INFORME DE AGENTE

🕶️ Agente: Lucía
✅ ¿Viene?: SÍ
👥 Acompañantes: +1
🎵 Canción: Bad Bunny - Titi me preguntó

💬 ¡Felicidades viejo!

🏆 Misión completada con: 🍕 Pizza
```

Tu amigo tiene que pulsar **enviar** en WhatsApp. Si no lo hace, no te llega nada.

## Probarla en local

Abre `index.html` con doble clic en el navegador. Funciona sin servidor.
Si alguien ya terminó la misión, al volver a entrar le sale un atajo para ir directo a confirmar.
