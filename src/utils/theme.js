const systemDark = window.matchMedia("(prefers-color-scheme: dark)");

const current = () => localStorage.getItem("theme") || "system";

function show() {
  const theme = current();
  const dark = theme === "dark" || (theme === "system" && systemDark.matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
}

// Remembered in the browser so the page opens in the right colors at once.
export function applyTheme(theme) {
  localStorage.setItem("theme", theme);
  show();
}

systemDark.addEventListener("change", show);
show();
