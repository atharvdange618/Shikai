const root = document.documentElement;
const picker = document.querySelectorAll<HTMLButtonElement>("button[data-t]");
const themeKey = "shikai-site-theme";
const themes = ["light", "dark", "tokyo", "dracula", "atom"] as const;
type Theme = (typeof themes)[number];

function applyTheme(theme: Theme) {
  root.dataset.theme = theme;
  for (const button of picker) {
    button.setAttribute("aria-pressed", String(button.dataset.t === theme));
  }
  const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (themeColor) themeColor.content = getComputedStyle(root).getPropertyValue("--bg").trim();
  document.dispatchEvent(new Event("shikai-theme-change"));
}

let savedTheme: string | null;
try {
  savedTheme = localStorage.getItem(themeKey);
} catch {
  savedTheme = null;
}

applyTheme(
  themes.find((theme) => theme === savedTheme) ??
    (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark"),
);

for (const button of picker) {
  button.addEventListener("click", () => {
    const theme = themes.find((name) => name === button.dataset.t);
    if (!theme) return;
    applyTheme(theme);
    try {
      localStorage.setItem(themeKey, theme);
    } catch {
      /** Storage can be blocked while the current page can still preview the theme. */
    }
  });
}
