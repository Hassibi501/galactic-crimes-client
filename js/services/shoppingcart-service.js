let cartService;

class ShoppingCartService {
  cart = {
    items: [],
    total: 0,
  };

  formatAmount(value) {
    if (typeof formatCurrency === "function") {
      return formatCurrency(value);
    }
    return `$${(Number(value) || 0).toFixed(2)}`;
  }

  getTotalItemCount() {
    return this.cart.items.reduce(
      (sum, item) => sum + (Number(item.quantity) || 0),
      0,
    );
  }

  addToCart(productId) {
    if (!userService.isLoggedIn()) {
      showLoginForm();
      return Promise.resolve();
    }

    const url = `${config.baseUrl}/cart/products/${productId}`;

    return axios
      .post(url, {})
      .then((response) => {
        this.setCart(response.data);
        this.updateCartDisplay();
      })
      .catch((error) => {
        const data = {
          error: "Add to cart failed.",
        };

        templateBuilder.append("error", data, "errors");
      });
  }

  updateQuantity(productId, quantity) {
    if (quantity < 1) return Promise.resolve();

    const url = `${config.baseUrl}/cart/products/${productId}`;

    return axios
      .put(url, { quantity })
      .then((response) => {
        this.setCart(response.data);
        this.updateCartDisplay();
        this.renderCartView();
      })
      .catch((error) => {
        const data = {
          error: "Updating cart quantity failed.",
        };

        templateBuilder.append("error", data, "errors");
      });
  }

  setCart(data) {
    this.cart = {
      items: [],
      total: data && data.total ? Number(data.total) : 0,
    };

    if (data && data.items) {
      for (const [, value] of Object.entries(data.items)) {
        this.cart.items.push(value);
      }
    }
  }

  resetCart() {
    this.cart = {
      items: [],
      total: 0,
    };
    this.updateCartDisplay();
  }

  loadCart() {
    const url = `${config.baseUrl}/cart`;

    return axios
      .get(url)
      .then((response) => {
        this.setCart(response.data);
        this.updateCartDisplay();
      })
      .catch((error) => {
        const data = {
          error: "Load cart failed.",
        };

        templateBuilder.append("error", data, "errors");
      });
  }

  loadCartPage() {
    if (!userService.isLoggedIn()) {
      showLoginForm();
      return Promise.resolve();
    }

    return this.loadCart()
      .then(() => productService.ensurePhotosLoaded())
      .then(() => templateBuilder.build("cart", this.cart, "main"))
      .then(() => this.renderCartView());
  }

  showCartError(message) {
    const errorBox = document.getElementById("cart-error");
    if (!errorBox) return;

    if (message) {
      errorBox.innerText = message;
      errorBox.classList.remove("d-none");
    } else {
      errorBox.innerText = "";
      errorBox.classList.add("d-none");
    }
  }

  renderCartView() {
    const listEl = document.getElementById("cart-item-list");
    const emptyEl = document.getElementById("cart-empty");
    const summaryEl = document.getElementById("cart-summary");
    const clearBtn = document.getElementById("clear-cart-btn");
    const countEl = document.getElementById("cart-summary-count");
    const subtotalEl = document.getElementById("cart-summary-subtotal");

    if (!listEl) return;

    listEl.innerHTML = "";

    if (this.cart.items.length === 0) {
      if (emptyEl) emptyEl.classList.remove("d-none");
      if (summaryEl) summaryEl.classList.add("d-none");
      if (clearBtn) clearBtn.classList.add("d-none");
      return;
    }

    if (emptyEl) emptyEl.classList.add("d-none");
    if (summaryEl) summaryEl.classList.remove("d-none");
    if (clearBtn) clearBtn.classList.remove("d-none");

    this.cart.items.forEach((item) => {
      this.buildItem(item, listEl);
    });

    if (countEl) countEl.innerText = this.getTotalItemCount();
    if (subtotalEl) subtotalEl.innerText = this.formatAmount(this.cart.total);
  }

  buildItem(item, parent) {
    const outerDiv = document.createElement("div");
    outerDiv.classList.add("cart-item");

    const headerDiv = document.createElement("div");
    const h4 = document.createElement("h4");
    h4.innerText = item.product.name;
    headerDiv.appendChild(h4);
    outerDiv.appendChild(headerDiv);

    const photoDiv = document.createElement("div");
    photoDiv.classList.add("photo");

    const img = document.createElement("img");
    img.src = productService.resolveImageUrl(item.product.imageUrl);
    img.alt = item.product.name;
    img.title = "Click to enlarge";
    img.addEventListener("click", () => {
      showImageDetailForm(item.product.name, img.src);
    });
    photoDiv.appendChild(img);

    const priceWrap = document.createElement("div");
    const priceH4 = document.createElement("h4");
    priceH4.classList.add("price");
    priceH4.innerText = this.formatAmount(item.product.price);
    priceWrap.appendChild(priceH4);

    const stockInfo = document.createElement("div");
    const availableStock = Number(item.product.stock) || 0;
    stockInfo.classList.add(
      "stock-status",
      availableStock > 0 ? "in-stock" : "out-of-stock",
    );
    stockInfo.innerText =
      availableStock > 0 ? `Available: ${availableStock}` : "Out of Stock";
    priceWrap.appendChild(stockInfo);

    photoDiv.appendChild(priceWrap);
    outerDiv.appendChild(photoDiv);

    const descriptionDiv = document.createElement("div");
    descriptionDiv.innerText = item.product.description;
    outerDiv.appendChild(descriptionDiv);

    const controlsDiv = document.createElement("div");
    controlsDiv.classList.add("cart-item-controls");

    const qtyGroup = document.createElement("div");
    qtyGroup.classList.add("qty-controls");

    const minusBtn = document.createElement("button");
    minusBtn.type = "button";
    minusBtn.classList.add("btn", "btn-sm", "btn-outline-secondary");
    minusBtn.innerText = "-";
    minusBtn.disabled = item.quantity <= 1;

    const qtySpan = document.createElement("span");
    qtySpan.classList.add("qty-value");
    qtySpan.innerText = item.quantity;

    const plusBtn = document.createElement("button");
    plusBtn.type = "button";
    plusBtn.classList.add("btn", "btn-sm", "btn-outline-secondary");
    plusBtn.innerText = "+";

    minusBtn.addEventListener("click", () => {
      minusBtn.disabled = true;
      plusBtn.disabled = true;
      this.showCartError("");
      this.updateQuantity(item.product.productId, item.quantity - 1);
    });

    plusBtn.addEventListener("click", () => {
      minusBtn.disabled = true;
      plusBtn.disabled = true;
      this.showCartError("");
      this.updateQuantity(item.product.productId, item.quantity + 1);
    });

    qtyGroup.appendChild(minusBtn);
    qtyGroup.appendChild(qtySpan);
    qtyGroup.appendChild(plusBtn);
    controlsDiv.appendChild(qtyGroup);

    const lineTotalDiv = document.createElement("div");
    lineTotalDiv.classList.add("cart-line-total");
    lineTotalDiv.innerText = this.formatAmount(item.lineTotal);
    controlsDiv.appendChild(lineTotalDiv);

    outerDiv.appendChild(controlsDiv);

    if (item.quantity > availableStock) {
      const warningDiv = document.createElement("div");
      warningDiv.classList.add("cart-stock-warning");
      warningDiv.innerText = `Only ${availableStock} in stock. Reduce quantity before checkout.`;
      outerDiv.appendChild(warningDiv);
    }

    parent.appendChild(outerDiv);
  }

  clearCart() {
    const url = `${config.baseUrl}/cart`;

    return axios
      .delete(url)
      .then((response) => {
        this.setCart(response.data);
        this.updateCartDisplay();
        this.showCartError("");
        this.renderCartView();
      })
      .catch((error) => {
        const data = {
          error: "Empty cart failed.",
        };

        templateBuilder.append("error", data, "errors");
      });
  }

  updateCartDisplay() {
    const itemCount = this.getTotalItemCount();
    const cartControl = document.getElementById("cart-items");

    if (cartControl) {
      cartControl.innerText = itemCount;
    }
  }
}

cartService = new ShoppingCartService();
