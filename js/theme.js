const THEMES = {
  jabba: {
    id: "jabba",
    colorScheme: "dark",
    title: "Galactic Crimes On Us",
    logoPath: "./images/logo-galactic-crimes.svg",
    logoAlt: "Galactic Crimes On Us",
    faviconPath:
      "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='6' fill='%2313161b'/%3E%3Cpolygon points='16,4 27,10 27,22 16,28 5,22 5,10' fill='none' stroke='%23d49b3a' stroke-width='2.2'/%3E%3Cpolygon points='16,10 21.5,13 21.5,19 16,22 10.5,19 10.5,13' fill='%23d49b3a'/%3E%3C/svg%3E",
    feeLabel: "Hutt Cartel Convenience Fee (10%)",
    formatCurrency(value) {
      const num = Number(value) || 0;
      const cents = Math.round(Math.abs(num) * 100);
      const decimals = cents % 10 === 0 ? 1 : 2;
      return `${num.toFixed(decimals)} Cr`;
    },
  },
  easyshop: {
    id: "easyshop",
    colorScheme: "light",
    title: "EasyShop",
    logoPath: "./images/logo.svg",
    logoAlt: "EasyShop",
    faviconPath: "./images/logo.svg",
    feeLabel: "Shipping",
    formatCurrency(value) {
      const num = Number(value) || 0;
      return `$${num.toFixed(2)}`;
    },
  },
};

function resolveActiveTheme() {
  const params = new URLSearchParams(window.location.search);
  const queryTheme = (params.get("theme") || "").trim().toLowerCase();

  if (queryTheme && THEMES[queryTheme]) {
    return THEMES[queryTheme];
  }

  const defaultTheme =
    typeof config !== "undefined" && config.theme
      ? String(config.theme).trim().toLowerCase()
      : "jabba";

  return THEMES[defaultTheme] || THEMES.jabba;
}

const activeTheme = resolveActiveTheme();

function getActiveTheme() {
  return activeTheme;
}

function formatCurrency(value) {
  return activeTheme.formatCurrency(value);
}

function getActiveFeeLabel() {
  return activeTheme.feeLabel;
}

function applyActiveTheme() {
  document.documentElement.setAttribute("data-theme", activeTheme.id);
  document.documentElement.setAttribute(
    "data-bs-theme",
    activeTheme.colorScheme,
  );
  document.title = activeTheme.title;

  const favicon = document.getElementById("favicon");
  if (favicon) {
    favicon.setAttribute("href", activeTheme.faviconPath);
  }
}

applyActiveTheme();
