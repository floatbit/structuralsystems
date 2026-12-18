export default class EyebrowEditor {
  constructor() {
    const dialog = document.querySelector('.eyebrow-editor-dialog');
    if (!dialog) return;
    const form = dialog.querySelector('form'), input = form.querySelector('input'), status = dialog.querySelector('[role="status"]');
    const cancel = dialog.querySelector('[data-cancel-eyebrow]');
    let opener, saving = false;
    document.addEventListener('click', event => {
      const button = event.target.closest('[data-edit-eyebrow]');
      if (!button) return;
      event.preventDefault(); opener = button;
      input.value = button.dataset.eyebrowValue ?? button.textContent.trim(); status.textContent = '';
      dialog.showModal(); input.focus();
    });
    cancel.addEventListener('click', () => dialog.close());
    dialog.addEventListener('keydown', event => { if (event.key === 'Escape') event.stopPropagation(); });
    dialog.addEventListener('cancel', event => { if (saving) event.preventDefault(); });
    dialog.addEventListener('close', () => opener?.focus());
    form.addEventListener('submit', async event => {
      event.preventDefault(); if (saving) return;
      saving = true; cancel.disabled = true; form.querySelector('[type="submit"]').disabled = true; status.textContent = 'Saving…';
      try {
        const id = opener.dataset.editEyebrow;
        const response = await fetch(dialog.dataset.url, { method: 'POST', body: new URLSearchParams({ action: 'structural_save_eyebrow', nonce: dialog.dataset.nonce, post_id: id, eyebrow: input.value }) });
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.data?.message || 'Unable to save. Please try again.');
        document.querySelectorAll(`[data-project-eyebrow="${id}"]`).forEach(node => { node.textContent = result.data.text; if (node.hasAttribute('data-edit-eyebrow')) node.dataset.eyebrowValue = result.data.text; });
        dialog.close();
      } catch (error) { status.textContent = error.message; }
      finally { saving = false; cancel.disabled = false; form.querySelector('[type="submit"]').disabled = false; }
    });
  }
}
