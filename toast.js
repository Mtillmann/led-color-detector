const box = document.querySelector('#toasts');

/** Shows a small notice. The same id replaces the old one. Without ms it stays until hideToast; with onTap it is a button. */
export function showToast(id, text, { ms, onTap } = {}) {
  hideToast(id);
  const toast = document.createElement(onTap ? 'button' : 'p');
  Object.assign(toast.dataset, { toast: id });
  toast.textContent = text;
  if (onTap) toast.addEventListener('click', onTap);
  box.append(toast);
  if (ms) setTimeout(() => toast.remove(), ms);
}

export function hideToast(id) {
  box.querySelector(`[data-toast="${id}"]`)?.remove();
}
