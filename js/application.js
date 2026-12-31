let priceSearchTimer = null;

function showLoginForm() {
  templateBuilder.build("login-form", {}, "login").then(() => {
    const usernameInput = document.getElementById("username");
    if (usernameInput) usernameInput.focus();
  });
}

function hideModalForm() {
  templateBuilder.clear("login");
}

function login() {
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value;
  const errorBox = document.getElementById("login-error");
  const submitBtn = document.getElementById("login-submit-btn");

  if (errorBox) {
    errorBox.classList.add("d-none");
    errorBox.innerText = "";
  }

  if (submitBtn) {
    submitBtn.disabled = true;
  }

  userService
    .login(username, password)
    .then(() => {
      hideModalForm();
    })
    .catch((error) => {
      const status = error && error.response ? error.response.status : null;
      const message =
        status === 401
          ? "Invalid username or password."
          : "Sign in failed. Please check that the server is running.";

      if (errorBox) {
        errorBox.innerText = message;
        errorBox.classList.remove("d-none");
      }
    })
    .finally(() => {
      if (submitBtn) {
        submitBtn.disabled = false;
      }
    });
}

function showProductImage(productId) {
  const product = productService.getProductById(productId);
  if (!product) return;

  showImageDetailForm(
    product.name,
    productService.resolveImageUrl(product.imageUrl),
  );
}

function showImageDetailForm(product, imageUrl) {
  const imageDetail = {
    name: product,
    imageUrl: imageUrl,
  };

  templateBuilder.build("image-detail", imageDetail, "login");
}

function loadHome() {
  productService.resetFilters();

  return templateBuilder.build("home", {}, "main").then(() =>
    Promise.all([
      categoryService.getAllCategories(loadCategories),
      productService.search().then((products) => {
        loadSubcategories(products);
        configurePriceSliders(products);
      }),
    ]),
  );
}

function editProfile() {
  profileService.loadProfile();
}

function saveProfile() {
  const profile = {
    firstName: document.getElementById("firstName").value.trim(),
    lastName: document.getElementById("lastName").value.trim(),
    phone: document.getElementById("phone").value.trim(),
    email: document.getElementById("email").value.trim(),
    address: document.getElementById("address").value.trim(),
    city: document.getElementById("city").value.trim(),
    state: document.getElementById("state").value.trim(),
    zip: document.getElementById("zip").value.trim(),
  };

  profileService.updateProfile(profile);
}

function showCart() {
  cartService.loadCartPage();
}

function clearCart() {
  cartService.clearCart();
}

function checkoutOrder() {
  orderService.checkout();
}

function showOrders() {
  orderService.loadOrdersPage();
}

function showOrderDetail(orderId) {
  orderService.loadOrderDetail(orderId);
}

function setCategory(control) {
  productService.addCategoryFilter(control.value);
  productService.search();
}

function setSubcategory(control) {
  productService.addSubcategoryFilter(control.value);
  productService.search();
}

function schedulePriceSearch() {
  clearTimeout(priceSearchTimer);
  priceSearchTimer = setTimeout(() => {
    productService.search();
  }, 150);
}

function setMinPrice(control) {
  const maxSlider = document.getElementById("max-price");
  const label = document.getElementById("min-price-display");

  let minVal = Number(control.value);
  const maxVal = maxSlider ? Number(maxSlider.value) : Number(control.max);

  if (minVal > maxVal) {
    minVal = maxVal;
    control.value = minVal;
  }

  label.innerText =
    typeof formatCurrency === "function"
      ? formatCurrency(minVal)
      : `$${minVal}`;
  productService.addMinPriceFilter(minVal > 0 ? minVal : "");
  schedulePriceSearch();
}

function setMaxPrice(control) {
  const minSlider = document.getElementById("min-price");
  const label = document.getElementById("max-price-display");

  let maxVal = Number(control.value);
  const minVal = minSlider ? Number(minSlider.value) : 0;
  const sliderMax = Number(control.max);

  if (maxVal < minVal) {
    maxVal = minVal;
    control.value = maxVal;
  }

  label.innerText =
    typeof formatCurrency === "function"
      ? formatCurrency(maxVal)
      : `$${maxVal}`;
  productService.addMaxPriceFilter(maxVal < sliderMax ? maxVal : "");
  schedulePriceSearch();
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    hideModalForm();
  }
});

document.addEventListener("DOMContentLoaded", () => {
  userService.setHeaderLogin().then(() => {
    if (userService.isLoggedIn()) {
      return cartService.loadCart();
    }
  });

  loadHome();
});
