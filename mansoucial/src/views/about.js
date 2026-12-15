import { CHARACTERS } from '../prompts.js';

export function renderAbout() {
    const chars = Object.values(CHARACTERS);

    const charListHtml = chars
        .map(
            (c) => `
      <li>
        <strong>${c.avatar} ${c.name}</strong> (${c.universe}) — ${c.description}
      </li>
    `
        )
        .join('');

    return `
    <section class="about-view">
      <h2>Acerca del Proyecto</h2>
      <p>
        Aplicación web de una sola página (SPA) desarrollada para el curso de programación,
        diseñada con enfoque <strong>mobile-first</strong> y desplegada en Vercel.
      </p>

      <h3>Arquitectura y Seguridad</h3>
      <ul>
        <li><strong>Routing SPA:</strong> Navegación con History API (<code>/home</code>, <code>/chat</code>, <code>/about</code>) y soporte para botones atrás/adelante.</li>
        <li><strong>Backend seguro:</strong> Las peticiones pasan por una Vercel Function (<code>/api/chat</code>); la clave de Gemini nunca se expone en el cliente.</li>
        <li><strong>Persistencia:</strong> Historial por personaje y tema (oscuro/claro) guardados en <code>localStorage</code>.</li>
        <li><strong>Testing:</strong> Tests unitarios con Vitest y jsdom.</li>
      </ul>

      <h3>Personajes Disponibles</h3>
      <ul class="about-chars">
        ${charListHtml}
      </ul>

      <div class="about-actions">
        <a href="/home" data-link class="btn-secondary">Volver al inicio</a>
        <a href="/chat" data-link class="btn-primary">Ir al chat</a>
      </div>
    </section>
  `;
}