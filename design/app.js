const root = document.documentElement;

document.querySelectorAll('[data-theme-set]').forEach((button) => {
  button.addEventListener('click', () => {
    root.dataset.theme = button.dataset.themeSet;
    document.querySelectorAll('[data-theme-set]').forEach((other) => {
      other.classList.toggle('is-active', other === button);
    });
  });
});
