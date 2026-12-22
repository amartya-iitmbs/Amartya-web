// Run before CSS and React so direct links use the chosen palette on first paint.
// Light is the default for everyone; dark shows only after a visitor picks it.
(() => {
  const root = document.documentElement;
  let preference;
  try { preference = localStorage.getItem('amartya-theme'); } catch { /* Storage may be disabled. */ }

  function apply() {
    const dark = preference === 'dark';
    root.dataset.theme = dark ? 'dark' : 'light';
    document.querySelector('meta[name="theme-color"]').content = dark ? '#0c1412' : '#0f3d2f';
  }

  apply();
  window.addEventListener('storage', (event) => {
    if (event.key === 'amartya-theme' || event.key === null) {
      preference = event.newValue;
      apply();
    }
  });
  window.addEventListener('amartya:toggle-theme', () => {
    preference = root.dataset.theme === 'dark' ? 'light' : 'dark';
    apply();
    try { localStorage.setItem('amartya-theme', preference); } catch { /* Still applies to this tab. */ }
  });
})();
