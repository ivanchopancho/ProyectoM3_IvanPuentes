// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import {
    addMessage,
    getHistory,
    hasSavedHistory,
    clearHistory,
    setSelectedCharacterId,
    getSelectedCharacterId,
    toggleTheme,
    getTheme
} from '../src/state.js';

describe('Persistencia, personajes y tema', () => {
    beforeEach(() => {
        localStorage.clear();
        document.documentElement.removeAttribute('data-theme');
    });

    it('guarda, detecta y borra el historial en localStorage por personaje', () => {
        expect(hasSavedHistory('glados')).toBe(false);

        addMessage('glados', 'user', 'Hola');
        expect(hasSavedHistory('glados')).toBe(true);
        expect(getHistory('glados')).toHaveLength(1);
        expect(getHistory('sherlock')).toHaveLength(0);

        clearHistory('glados');
        expect(hasSavedHistory('glados')).toBe(false);
        expect(getHistory('glados')).toHaveLength(0);
    });

    it('persiste el personaje seleccionado', () => {
        setSelectedCharacterId('sherlock');
        expect(getSelectedCharacterId()).toBe('sherlock');
    });

    it('alterna entre modo oscuro y claro', () => {
        expect(getTheme()).toBe('dark');
        const next = toggleTheme();
        expect(next).toBe('light');
        expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    });
});