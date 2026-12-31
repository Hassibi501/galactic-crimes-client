let orderService;

class OrderService {
  isCheckingOut = false;

  formatAmount(value) {
    if (typeof formatCurrency === "function") {
      return formatCurrency(value);
    }
    return `$${(Number(value) || 0).toFixed(2)}`;
  }

  getFeeLabel() {
    if (typeof getActiveFeeLabel === "function") {
      return getActiveFeeLabel();
    }
    return "Hutt Cartel Convenience Fee (10%)";
  }

  formatDate(isoDate) {
    if (!isoDate) return "N/A";
    const parsed = new Date(isoDate);
    if (Number.isNaN(parsed.getTime())) return isoDate;

    return parsed.toLocaleString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  }

  buildOrderViewModel(order) {
    const rawItems = Array.isArray(order.lineItems) ? order.lineItems : [];
    let itemsSubtotal = 0;
    let itemCount = 0;

    const lineItems = rawItems.map((item) => {
      const unitPrice = Number(item.salesPrice) || 0;
      const quantity = Number(item.quantity) || 0;
      const discount = Number(item.discount) || 0;
      const lineTotal = unitPrice * quantity - discount;

      itemsSubtotal += lineTotal;
      itemCount += quantity;

      return {
        ...item,
        productName: productService.getProductNameById(item.productId),
        formattedUnitPrice: this.formatAmount(unitPrice),
        formattedLineTotal: this.formatAmount(lineTotal),
      };
    });

    const shippingAmount = Number(order.shippingAmount) || 0;
    const orderTotal = itemsSubtotal + shippingAmount;
    const addressParts = [order.address, order.city, order.state, order.zip]
      .map((part) => (part || "").trim())
      .filter((part) => part.length > 0);

    return {
      orderId: order.orderId,
      formattedDate: this.formatDate(order.date),
      shippingAddress:
        addressParts.length > 0 ? addressParts.join(", ") : "Not provided",
      itemCount,
      lineItems,
      hasFee: shippingAmount > 0,
      feeLabel: this.getFeeLabel(),
      formattedSubtotal: this.formatAmount(itemsSubtotal),
      formattedFee: this.formatAmount(shippingAmount),
      formattedTotal: this.formatAmount(orderTotal),
    };
  }

  checkout() {
    if (!userService.isLoggedIn()) {
      showLoginForm();
      return Promise.resolve();
    }

    if (this.isCheckingOut) return Promise.resolve();

    this.isCheckingOut = true;
    const checkoutBtn = document.getElementById("checkout-btn");
    if (checkoutBtn) {
      checkoutBtn.disabled = true;
      checkoutBtn.innerText = "Processing...";
    }

    cartService.showCartError("");

    return axios
      .post(`${config.baseUrl}/orders`)
      .then((response) => {
        const order = response.data;
        cartService.resetCart();

        return productService.ensureAllProductsLoaded().then(() => {
          const viewModel = this.buildOrderViewModel(order);
          return templateBuilder.build("order-receipt", viewModel, "main");
        });
      })
      .catch((error) => {
        const status = error && error.response ? error.response.status : null;

        if (status === 409) {
          return cartService.loadCart().then(() => {
            cartService.renderCartView();

            const overStockItems = cartService.cart.items
              .filter(
                (item) => item.quantity > (Number(item.product.stock) || 0),
              )
              .map(
                (item) =>
                  `${item.product.name} (requested ${item.quantity}, available ${Number(item.product.stock) || 0})`,
              );

            const msg =
              overStockItems.length > 0
                ? `Insufficient stock for: ${overStockItems.join("; ")}. Reduce quantity and try again.`
                : "One or more items exceed available stock. Quantities have been refreshed.";

            cartService.showCartError(msg);
          });
        }

        if (status === 400) {
          cartService.showCartError(
            "Your cart is empty. Add items before checking out.",
          );
          return;
        }

        cartService.showCartError("Checkout failed. Please try again.");
      })
      .finally(() => {
        this.isCheckingOut = false;
        const btn = document.getElementById("checkout-btn");
        if (btn) {
          btn.disabled = false;
          btn.innerText = "Checkout";
        }
      });
  }

  loadOrdersPage() {
    if (!userService.isLoggedIn()) {
      showLoginForm();
      return Promise.resolve();
    }

    return Promise.all([
      axios.get(`${config.baseUrl}/orders`),
      productService.ensureAllProductsLoaded(),
    ])
      .then(([response]) => {
        const rawOrders = Array.isArray(response.data) ? response.data : [];

        rawOrders.sort((a, b) => {
          const timeDiff = new Date(b.date || 0) - new Date(a.date || 0);
          return timeDiff !== 0 ? timeDiff : b.orderId - a.orderId;
        });

        const orders = rawOrders.map((order) =>
          this.buildOrderViewModel(order),
        );

        return templateBuilder.build(
          "orders",
          {
            orders,
            hasOrders: orders.length > 0,
            noOrders: orders.length === 0,
          },
          "main",
        );
      })
      .catch(() => {
        templateBuilder.append(
          "error",
          { error: "Loading order history failed." },
          "errors",
        );
      });
  }

  loadOrderDetail(orderId) {
    if (!userService.isLoggedIn()) {
      showLoginForm();
      return Promise.resolve();
    }

    return Promise.all([
      axios.get(`${config.baseUrl}/orders/${orderId}`),
      productService.ensureAllProductsLoaded(),
    ])
      .then(([response]) => {
        const viewModel = this.buildOrderViewModel(response.data);
        return templateBuilder.build("order-detail", viewModel, "main");
      })
      .catch((error) => {
        const status = error && error.response ? error.response.status : null;
        let message = "Loading order details failed.";

        if (status === 403)
          message = "You do not have permission to view this order.";
        else if (status === 404) message = `Order #${orderId} was not found.`;

        templateBuilder.append("error", { error: message }, "errors");
      });
  }
}

orderService = new OrderService();
