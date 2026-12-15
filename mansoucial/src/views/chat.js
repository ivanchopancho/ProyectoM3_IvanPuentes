import { CHARACTERS } from '../prompts.js';
import {
    getSelectedCharacterId,
    getHistory,
    hasSavedHistory,
    addMessage,
    clearHistory,
    toGeminiContents
} from '../state.js';

function escapeHtml(str) {
    return str
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;');
}

function renderMessageBubble(msg, character) {
    const isUser = msg.role === 'user';
    const text = msg.parts?.[0]?.text || '';
    const senderLabel = isUser ? 'Tú' : character.name;

    return `
    <article class="message ${isUser ? 'user' : 'model'}" data-msg-id="${msg.id}">
      <div class="message-meta">
        <span>${senderLabel}</span>
        <time>${msg.timestamp || ''}</time>
      </div>
      <p class="message-text">${escapeHtml(text)}</p>
      ${!isUser
            ? `<button type="button" class="copy-btn" data-copy-text="${escapeHtml(text)}" aria-label="Copiar respuesta">
               Copiar
             </button>`
            : ''
        }
    </article>
  `;
}

export function renderChat() {
    const charId = getSelectedCharacterId();
    const character = CHARACTERS[charId] || CHARACTERS.glados;
    const history = getHistory(character.id);
    const saved = hasSavedHistory(character.id);

    return `
    <section class="chat-view">
      <header class="chat-header">
        <div class="chat-char-info">
          <span class="avatar">${character.avatar}</span>
          <div>
            <h2>${character.name}</h2>
            <span class="badge ${saved ? 'badge-saved' : 'badge-empty'}" id="storage-badge">
              ${saved ? 'Historial guardado en localStorage' : 'Sin historial guardado'}
            </span>
          </div>
        </div>
        <div class="chat-actions">
          <a href="/home" data-link class="btn-secondary">Cambiar personaje</a>
          <button type="button" id="clear-history-btn" class="btn-danger">Borrar historial</button>
        </div>
      </header>

      <div id="messages-list" class="messages-list" aria-live="polite">
        ${history.length
            ? history.map((m) => renderMessageBubble(m, character)).join('')
            : `<p class="empty-chat">Inicia una conversación con <strong>${character.name}</strong>.</p>`
        }
      </div>

      <div id="typing-indicator" class="typing-indicator hidden">
        <span>${character.name} está escribiendo</span>
        <span class="dots"><span>.</span><span>.</span><span>.</span></span>
      </div>

      <div id="error-banner" class="error-banner hidden" role="alert"></div>

      <form id="chat-form" class="chat-form">
        <textarea
          id="chat-input"
          rows="1"
          placeholder="Escribe un mensaje para ${character.name}..."
          required
        ></textarea>
        <button type="submit" id="send-btn" class="btn-primary">Enviar</button>
      </form>
    </section>
  `;
}

export function mountChatEvents() {
    const charId = getSelectedCharacterId();
    const character = CHARACTERS[charId] || CHARACTERS.glados;

    const messagesList = document.getElementById('messages-list');
    const form = document.getElementById('chat-form');
    const input = document.getElementById('chat-input');
    const sendBtn = document.getElementById('send-btn');
    const typingEl = document.getElementById('typing-indicator');
    const errorEl = document.getElementById('error-banner');
    const clearBtn = document.getElementById('clear-history-btn');
    const badgeEl = document.getElementById('storage-badge');

    if (!form || !messagesList) return;

    const scrollToBottom = () => {
        messagesList.scrollTop = messagesList.scrollHeight;
    };

    const updateStorageBadge = () => {
        const saved = hasSavedHistory(character.id);
        badgeEl.textContent = saved ? 'Historial guardado en localStorage' : 'Sin historial guardado';
        badgeEl.className = `badge ${saved ? 'badge-saved' : 'badge-empty'}`;
    };

    const showError = (msg) => {
        errorEl.textContent = msg;
        errorEl.classList.remove('hidden');
    };

    const hideError = () => {
        errorEl.textContent = '';
        errorEl.classList.add('hidden');
    };

    scrollToBottom();

    // Copiar respuesta al portapapeles (delegación de eventos)
    messagesList.addEventListener('click', async (e) => {
        const btn = e.target.closest('.copy-btn');
        if (!btn) return;

        const textToCopy = btn.getAttribute('data-copy-text') || '';
        try {
            await navigator.clipboard.writeText(textToCopy);
            const prevLabel = btn.textContent;
            btn.textContent = '¡Copiado!';
            setTimeout(() => {
                btn.textContent = prevLabel;
            }, 1500);
        } catch {
            showError('No se pudo copiar el texto al portapapeles.');
        }
    });

    // Borrar historial de localStorage
    clearBtn.addEventListener('click', () => {
        clearHistory(character.id);
        messagesList.innerHTML = `<p class="empty-chat">Historial borrado. Escribe algo para comenzar de nuevo.</p>`;
        updateStorageBadge();
        hideError();
    });

    // Enviar con Enter (Shift+Enter permite salto de línea)
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            form.requestSubmit();
        }
    });

    // Envío del formulario y llamada segura a Vercel Function
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const promptText = input.value.trim();
        if (!promptText) return;

        hideError();
        input.value = '';
        input.disabled = true;
        sendBtn.disabled = true;

        // Quitar mensaje vacío si existía
        const emptyMsg = messagesList.querySelector('.empty-chat');
        if (emptyMsg) emptyMsg.remove();

        const userMsg = addMessage(character.id, 'user', promptText);
        updateStorageBadge();
        messagesList.insertAdjacentHTML('beforeend', renderMessageBubble(userMsg, character));
        scrollToBottom();

        typingEl.classList.remove('hidden');
        scrollToBottom();

        try {
            const currentHistory = getHistory(character.id);
            const res = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    history: toGeminiContents(currentHistory),
                    systemInstruction: character.systemPrompt
                })
            });

            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.error || 'Error al comunicarse con el servidor.');
            }

            const replyText = data.reply || 'Sin respuesta.';
            const modelMsg = addMessage(character.id, 'model', replyText);
            updateStorageBadge();
            messagesList.insertAdjacentHTML('beforeend', renderMessageBubble(modelMsg, character));
            scrollToBottom();
        } catch (err) {
            showError(err.message || 'Ocurrió un error inesperado.');
        } finally {
            typingEl.classList.add('hidden');
            input.disabled = false;
            sendBtn.disabled = false;
            input.focus();
        }
    });
}