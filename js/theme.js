// Theme switch (temporary): compares the brand themes. The inline script in <head> applies the
// saved or ?theme= choice before first paint; this file wires the switch and remembers the choice.
// Remove together with styles/components/theme-switch.css once a theme is final.

(() => {
  const KEY = "kulam-theme";
  const DEFAULT = "premium";
  const root = document.documentElement;
  const switcher = document.querySelector("[data-theme-switch]");
  if (!switcher) return;

  const options = [...switcher.querySelectorAll("[data-theme-option]")];
  const current = () => root.dataset.theme || DEFAULT;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function syncMetaColor() {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = getComputedStyle(root).getPropertyValue("--ds-color-bg").trim();
  }

  function render() {
    for (const option of options) option.setAttribute("aria-pressed", String(option.dataset.themeOption === current()));
    syncMetaColor();
  }

  function apply(theme) {
    if (theme === DEFAULT) delete root.dataset.theme;
    else root.dataset.theme = theme;
    try {
      localStorage.setItem(KEY, theme);
    } catch {
      // Storage can be blocked (private mode); the choice then lasts for this page only.
    }
    render();
  }

  for (const option of options) {
    option.addEventListener("click", () => {
      const theme = option.dataset.themeOption;
      if (theme === current()) return;
      if (!document.startViewTransition || reducedMotion.matches) {
        apply(theme);
        return;
      }
      root.dataset.themeTransition = "";
      document.startViewTransition(() => apply(theme)).finished.finally(() => {
        delete root.dataset.themeTransition;
      });
    });
  }

  render();
})();
