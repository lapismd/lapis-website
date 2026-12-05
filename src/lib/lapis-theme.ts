export function initThemeSwitches() {
  StarlightThemeProvider.updatePickers();
  for (const button of document.querySelectorAll<HTMLButtonElement>(
    "[data-theme-switch]",
  )) {
    button.addEventListener("click", () => {
      const next =
        document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      StarlightThemeProvider.savePreference(next);
    });
    button.hidden = false;
  }
}
