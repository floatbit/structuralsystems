import Cookies from 'js-cookie';
import { openModal, closeModal, contentLoader } from './modal';

export default class Favorites {
  constructor() {
    this.panel = document.querySelector('.panel-favorites');
    if (!this.panel) return;
    document.querySelectorAll('[data-open-favorites]').forEach(button => {
      button.addEventListener('click', () => { openModal(this.panel); this.load(); });
      button.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); button.click ? button.click() : button.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
      });
    });
    this.panel.querySelector('.close').addEventListener('click', () => closeModal(this.panel));
    document.addEventListener('favorites-changed', () => { if (!this.panel.classList.contains('hidden')) this.load(); });
  }
  async load() {
    this.controller?.abort();
    const controller = new AbortController(); this.controller = controller;
    const results = this.panel.querySelector('.favorites-results');
    let ids = [];
    try { const stored = JSON.parse(Cookies.get('favorited-posts') || '[]'); if (Array.isArray(stored)) ids = stored; } catch (_) {}
    if (!ids.length) { results.textContent = 'No favorites yet. Use the star on a project to save it.'; return; }
    results.innerHTML = contentLoader();
    try {
      const response = await fetch(this.panel.dataset.url, { method: 'POST', signal: controller.signal, body: new URLSearchParams({ action: 'structural_favorite_projects', ids: JSON.stringify(ids) }) });
      if (!response.ok) throw new Error('Unable to load favorites. Please try again.');
      const html = await response.text();
      if (!controller.signal.aborted) results.innerHTML = html;
    } catch (error) { if (!controller.signal.aborted) results.textContent = error.message; }
  }
}
