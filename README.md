# Mansoucial

Aplicación web de una sola página (SPA) _mobile-first_ construida con **Vanilla JavaScript**, **History API**, **Vite** y **Vercel Serverless Functions**, integrada con **Google Gemini AI** (`gemini-3.5-flash-lite`) para mantener conversaciones persistentes con personajes de ficción.

## Arquitectura y stack tecnológico

- **Frontend SPA:** JavaScript modular nativo (`ES Modules`), sin React, Vue ni dependencias de estado externas.
- **Enrutamiento:** Navegación basada en `window.history.pushState` y evento `popstate`, respaldada por reglas de reescritura en `vercel.json` para evitar errores `404` al recargar rutas directas.
- **Gestión de estado y persistencia:** Módulo centralizado `src/state.js` que administra el personaje seleccionado, el historial por personaje y el tema (`dark` / `light`) sobre `localStorage`.
- **Backend serverless:** Función `api/chat.js` ejecutada en Vercel, encargada de leer `process.env.GEMINI_API_KEY`, aplicar el `systemPrompt` del personaje activo, normalizar el historial (`toGeminiContents`) y devolver la respuesta del modelo.
- **Estilos:** Hoja CSS _mobile-first_ (`src/style.css`) con variables CSS (`:root[data-theme="dark"]` y `:root[data-theme="light"]`) y puntos de quiebre responsivos.

## Estructura del proyecto

```text
mansoucial/
├── api/
│   └── chat.js           # Endpoint serverless hacia Google Gemini API
├── src/
│   ├── views/
│   │   ├── home.js       # Galería de personajes y selección
│   │   ├── chat.js       # Vista de conversación, envío y copia de mensajes
│   │   └── about.js      # Información del proyecto
│   ├── prompts.js        # Catálogo CHARACTERS y system prompts
│   ├── state.js          # Estado global y persistencia en localStorage
│   ├── router.js         # Enrutador client-side con History API
│   ├── main.js           # Punto de entrada, navbar y montaje de vistas
│   └── style.css         # Estilos mobile-first y temas claro/oscuro
├── index.html
├── package.json
└── vercel.json           # Rewrites SPA y configuración de despliegue
```

## Configuración y despliegue en Vercel

1. **Variables de entorno:** Configurar `GEMINI_API_KEY` en el panel de Vercel (y opcionalmente `GEMINI_MODEL`, por defecto `gemini-3.5-flash-lite`). Mantener `.env.local` fuera del control de versiones mediante `.gitignore`.
2. **Root Directory:** Si el repositorio alberga la aplicación dentro de una subcarpeta (por ejemplo `mansoucial`), establecer `Root Directory` en esa carpeta dentro de la configuración del proyecto en Vercel.
3. **Build y salida:**
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. **Rewrites SPA:** Asegurar que `vercel.json` redirija rutas de interfaz hacia `index.html` sin interceptar las peticiones a `/api/*`.

## Flujo de datos

1. El usuario elige un personaje en `home.js`, lo cual invoca `setSelectedCharacterId(charId)` en `src/state.js` y navega a `/chat`.
2. `chat.js` recupera el personaje en `CHARACTERS` (`prompts.js`) y carga su historial previo mediante `getHistory(characterId)`.
3. Al enviar un mensaje, `chat.js` guarda el turno del usuario con `addMessage(characterId, 'user', text)`, transforma el historial con `toGeminiContents(history)` y realiza un `POST` a `/api/chat` con `{ characterId, systemPrompt, contents }`.
4. `api/chat.js` consulta a Gemini con `maxOutputTokens` configurado para evitar cortes y retorna el texto generado.
5. `chat.js` persiste la respuesta con `addMessage(characterId, 'model', replyText)` y actualiza el DOM.
