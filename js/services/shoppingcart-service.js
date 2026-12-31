let cartService;

class ShoppingCartService {

    cart = {
        items: [],
        total: 0
    };

    addToCart(productId) {
        const url = `${config.baseUrl}/cart/products/${productId}`;

        return axios.post(url, {})
            .then(response => {
                this.setCart(response.data);
                this.updateCartDisplay();
            })
            .catch(error => {
                const data = {
                    error: "Add to cart failed."
                };

                templateBuilder.append("error", data, "errors");
            });
    }

    setCart(data) {
        this.cart = {
            items: [],
            total: data && data.total ? data.total : 0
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
            total: 0
        };
        this.updateCartDisplay();
    }

    loadCart() {
        const url = `${config.baseUrl}/cart`;

        return axios.get(url)
            .then(response => {
                this.setCart(response.data);
                this.updateCartDisplay();
            })
            .catch(error => {
                const data = {
                    error: "Load cart failed."
                };

                templateBuilder.append("error", data, "errors");
            });
    }

    loadCartPage() {
        return this.loadCart()
            .then(() => productService.ensurePhotosLoaded())
            .then(() => templateBuilder.build("cart", this.cart, "main"))
            .then(() => this.renderCartItems());
    }

    renderCartItems() {
        const parent = document.getElementById("cart-item-list");
        if (!parent) return;

        parent.innerHTML = "";
        this.cart.items.forEach(item => {
            this.buildItem(item, parent);
        });
    }

    buildItem(item, parent) {
        const outerDiv = document.createElement("div");
        outerDiv.classList.add("cart-item");

        const div = document.createElement("div");
        outerDiv.appendChild(div);
        const h4 = document.createElement("h4");
        h4.innerText = item.product.name;
        div.appendChild(h4);

        const photoDiv = document.createElement("div");
        photoDiv.classList.add("photo");
        const img = document.createElement("img");
        img.src = productService.resolveImageUrl(item.product.imageUrl);
        img.alt = item.product.name;
        img.addEventListener("click", () => {
            showImageDetailForm(item.product.name, img.src);
        });
        photoDiv.appendChild(img);

        const priceH4 = document.createElement("h4");
        priceH4.classList.add("price");
        priceH4.innerText = `$${item.product.price}`;
        photoDiv.appendChild(priceH4);
        outerDiv.appendChild(photoDiv);

        const descriptionDiv = document.createElement("div");
        descriptionDiv.innerText = item.product.description;
        outerDiv.appendChild(descriptionDiv);

        const quantityDiv = document.createElement("div");
        quantityDiv.innerText = `Quantity: ${item.quantity}`;
        outerDiv.appendChild(quantityDiv);

        parent.appendChild(outerDiv);
    }

    clearCart() {
        const url = `${config.baseUrl}/cart`;

        return axios.delete(url)
            .then(response => {
                this.setCart(response.data);
                this.updateCartDisplay();
                this.renderCartItems();
            })
            .catch(error => {
                const data = {
                    error: "Empty cart failed."
                };

                templateBuilder.append("error", data, "errors");
            });
    }

    updateCartDisplay() {
        const itemCount = this.cart.items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
        const cartControl = document.getElementById("cart-items");

        if (cartControl) {
            cartControl.innerText = itemCount;
        }
    }
}

cartService = new ShoppingCartService();