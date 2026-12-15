import { renderHome } from './views/home.js';
import { renderChat } from './views/chat.js';
import { renderAbout } from './views/about.js';

const routes = {
    '/': renderHome,
    '/home': renderHome,
    '/chat': renderChat,
    '/about': renderAbout,
};

export function navigateTo(url) {
    window.history.pushState(null, null, url);
    router();
}

export function router() {
    const path = window.location.pathname;
    const view = routes[path] || renderHome;
    const app = document.getElementById('app');
    app.innerHTML = view();

    // Disparar evento personalizado para inicializar listeners de la vista cargada
    window.dispatchEvent(new CustomEvent('viewLoaded', { detail: path }));
}

export function initRouter() {
    // Interceptar clics en enlaces con atributo data-link
    document.addEventListener('click', (e) => {
        if (e.target.matches('[data-link]')) {
            e.preventDefault();
            navigateTo(e.target.getAttribute('href'));
        }
    });

    // Manejar botones Atrás / Adelante del navegador
    window.addEventListener('popstate', router);

    // Redirigir raíz a /home si se desea
    if (window.location.pathname === '/') {
        window.history.replaceState(null, null, '/home');
    }
    router();
}