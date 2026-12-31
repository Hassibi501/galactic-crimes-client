function loadCategories(categories) {
  const select = document.getElementById("category-select");
  if (!select || !Array.isArray(categories)) return;

  select.innerHTML = '<option value="0">Show All</option>';

  categories.forEach((c) => {
    const option = document.createElement("option");
    option.value = c.categoryId;
    option.innerText = c.name;
    select.appendChild(option);
  });
}

function loadSubcategories(products) {
  const select = document.getElementById("subcategory-select");
  if (!select || !Array.isArray(products)) return;

  const uniqueSubcategories = [
    ...new Set(
      products
        .map((p) => (p.subCategory || "").trim())
        .filter((value) => value.length > 0),
    ),
  ].sort((a, b) => a.localeCompare(b));

  select.innerHTML = '<option value="">Show All</option>';

  uniqueSubcategories.forEach((sub) => {
    const option = document.createElement("option");
    option.value = sub;
    option.innerText = sub;
    select.appendChild(option);
  });
}

function configurePriceSliders(products) {
  const minSlider = document.getElementById("min-price");
  const maxSlider = document.getElementById("max-price");
  const minDisplay = document.getElementById("min-price-display");
  const maxDisplay = document.getElementById("max-price-display");

  if (!minSlider || !maxSlider || !minDisplay || !maxDisplay) return;

  const maxCatalogPrice = Array.isArray(products)
    ? products.reduce((max, p) => Math.max(max, Number(p.price) || 0), 0)
    : 0;

  const upperBound =
    maxCatalogPrice > 0
      ? Math.max(100, Math.ceil(maxCatalogPrice / 50) * 50)
      : 1500;

  minSlider.max = upperBound;
  minSlider.value = 0;
  maxSlider.max = upperBound;
  maxSlider.value = upperBound;

  minDisplay.innerText =
    typeof formatCurrency === "function" ? formatCurrency(0) : "$0.00";
  maxDisplay.innerText =
    typeof formatCurrency === "function"
      ? formatCurrency(upperBound)
      : `$${upperBound}`;
}
