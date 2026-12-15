import './style.css';
import { initRouter } from './router.js';
import { getTheme, setTheme, toggleTheme } from './state.js';
import { mountHomeEvents } from './views/home.js';
import { mountChatEvents } from './views/chat.js';

// Aplicar tema guardado al cargar
setTheme(getTheme());

const themeBtn = document.getElementById('theme-toggle');
const syncThemeLabel = () => {
    if (!themeBtn) return;
    const current = getTheme();
    themeBtn.textContent = current === 'dark' ? '☀️ Modo claro' : '🌙 Modo oscuro';
};

if (themeBtn) {
    syncThemeLabel();
    themeBtn.addEventListener('click', () => {
        toggleTheme();
        syncThemeLabel();
    });
}

// Montar eventos de la vista activa tras cada navegación SPA
window.addEventListener('viewLoaded', (e) => {
    const path = e.detail;
    if (path === '/home' || path === '/') {
        mountHomeEvents();
    } else if (path === '/chat') {
        mountChatEvents();
    }
});

initRouter();