//localStorage, historial, 


const STORAGE_PREFIX = 'gemini_char_chat_';
const CHAR_KEY = 'gemini_selected_character';
const THEME_KEY = 'gemini_theme';

export function getSelectedCharacterId(defaultId = 'glados') {
    return localStorage.getItem(CHAR_KEY) || defaultId;
}

export function setSelectedCharacterId(characterId) {
    localStorage.setItem(CHAR_KEY, characterId);
}

export function getHistory(characterId) {
    try {
        const raw = localStorage.getItem(`${STORAGE_PREFIX}${characterId}`);
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
}

export function hasSavedHistory(characterId) {
    return getHistory(characterId).length > 0;
}

export function addMessage(characterId, role, text) {
    const history = getHistory(characterId);
    const message = {
        id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()),
        role, // 'user' | 'model'
        parts: [{ text }],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    history.push(message);
    localStorage.setItem(`${STORAGE_PREFIX}${characterId}`, JSON.stringify(history));
    return message;
}

export function clearHistory(characterId) {
    localStorage.removeItem(`${STORAGE_PREFIX}${characterId}`);
}

// Formatea el historial para enviarlo a /api/chat sin campos extra
export function toGeminiContents(history) {
    return history.map(({ role, parts }) => ({ role, parts }));
}

// Modo oscuro / claro
export function getTheme() {
    return localStorage.getItem(THEME_KEY) || 'dark';
}

export function setTheme(theme) {
    localStorage.setItem(THEME_KEY, theme);
    document.documentElement.setAttribute('data-theme', theme);
}

export function toggleTheme() {
    const next = getTheme() === 'dark' ? 'light' : 'dark';
    setTheme(next);
    return next;
}