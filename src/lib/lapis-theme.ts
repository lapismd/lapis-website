export function initThemeSwitches() {
  StarlightThemeProvider.updatePickers();
  for (const button of document.querySelectorAll<HTMLButtonElement>(
    "[data-theme-switch]",
  )) {
    button.addEventListener("click", () => {
      const next =
        document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      StarlightThemeProvider.updatePickers(next);
      try {
        localStorage.setItem("starlight-theme", next);
      } catch {
        /* The switch still works for this page if storage is blocked. */
      }
    });
    button.hidden = false;
  }
}
