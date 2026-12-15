import { CHARACTERS } from '../prompts.js';
import { getSelectedCharacterId, setSelectedCharacterId, hasSavedHistory } from '../state.js';
import { navigateTo } from '../router.js';

export function renderHome() {
    const selectedId = getSelectedCharacterId();
    const cardsHtml = Object.values(CHARACTERS)
        .map((char) => {
            const isSelected = char.id === selectedId;
            const saved = hasSavedHistory(char.id);
            return `
        <article class="char-card ${isSelected ? 'selected' : ''}" data-char-id="${char.id}">
          <div class="char-card-header">
            <span class="avatar">${char.avatar}</span>
            <div>
              <h3>${char.name}</h3>
              <p class="char-role">${char.role} · ${char.universe}</p>
            </div>
          </div>
          <p class="char-desc">${char.description}</p>
          <div class="char-card-footer">
            <span class="badge ${saved ? 'badge-saved' : 'badge-empty'}">
              ${saved ? 'Historial guardado' : 'Nuevo chat'}
            </span>
            <button type="button" class="btn-select-char" data-select-id="${char.id}">
              ${isSelected ? 'Seleccionado' : 'Elegir personaje'}
            </button>
          </div>
        </article>
      `;
        })
        .join('');

    return `
    <section class="home-view">
      <div class="hero">
        <h1>Chatea con Personajes Ficticios</h1>
        <p>Elige un personaje y conversa con él usando Google Gemini AI.</p>
        <div class="hero-actions">
          <button type="button" id="start-chat-btn" class="btn-primary">Empezar a chatear</button>
          <a href="/about" data-link class="btn-secondary">Acerca del proyecto</a>
        </div>
      </div>
      <div class="gallery-section">
        <h2>Galería de personajes</h2>
        <div class="character-grid" id="character-grid">${cardsHtml}</div>
      </div>
    </section>
  `;
}

export function mountHomeEvents() {
    const grid = document.getElementById('character-grid');
    const startBtn = document.getElementById('start-chat-btn');

    if (grid) {
        grid.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-select-id]');
            if (!btn) return;

            const charId = btn.getAttribute('data-select-id');
            setSelectedCharacterId(charId);

            grid.querySelectorAll('.char-card').forEach((card) => {
                const active = card.getAttribute('data-char-id') === charId;
                card.classList.toggle('selected', active);
                const selectBtn = card.querySelector('.btn-select-char');
                if (selectBtn) selectBtn.textContent = active ? 'Seleccionado' : 'Elegir personaje';
            });
        });
    }

    if (startBtn) {
        startBtn.addEventListener('click', () => navigateTo('/chat'));
    }
}