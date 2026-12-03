const root = document.documentElement;
const themeKey = "shikai-site-theme";
const themes = ["light", "dark", "tokyo", "dracula", "atom"] as const;
type Theme = (typeof themes)[number];

function applyTheme(theme: Theme) {
  root.dataset.theme = theme;
  syncTheme();
  document.dispatchEvent(new Event("shikai-theme-change"));
}

export function syncTheme() {
  for (const button of document.querySelectorAll<HTMLButtonElement>("button[data-t]")) {
    button.setAttribute("aria-pressed", String(button.dataset.t === root.dataset.theme));
  }
  const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (themeColor) themeColor.content = getComputedStyle(root).getPropertyValue("--bg").trim();
}

document.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) return;
  const button = event.target.closest<HTMLButtonElement>("button[data-t]");
  const theme = themes.find((name) => name === button?.dataset.t);
  if (!theme) return;
  applyTheme(theme);
  try {
    localStorage.setItem(themeKey, theme);
  } catch {
    /** Storage can be blocked while the current page can still preview the theme. */
  }
});
