let productService;

class ProductService {
  photos = [];
  photosPromise = null;
  products = [];
  allProducts = [];
  searchRequestId = 0;

  filter = {
    cat: undefined,
    minPrice: undefined,
    maxPrice: undefined,
    subCategory: undefined,
    queryString: () => {
      const params = new URLSearchParams();
      if (this.filter.cat) params.append("cat", this.filter.cat);
      if (this.filter.minPrice) params.append("minPrice", this.filter.minPrice);
      if (this.filter.maxPrice) params.append("maxPrice", this.filter.maxPrice);
      if (this.filter.subCategory)
        params.append("subCategory", this.filter.subCategory);

      const qs = params.toString();
      return qs.length > 0 ? `?${qs}` : "";
    },
  };

  constructor() {
    this.ensurePhotosLoaded();
  }

  formatAmount(value) {
    if (typeof formatCurrency === "function") {
      return formatCurrency(value);
    }
    return `$${(Number(value) || 0).toFixed(2)}`;
  }

  ensurePhotosLoaded() {
    if (!this.photosPromise) {
      this.photosPromise = axios
        .get("./images/products/photos.json")
        .then((response) => {
          this.photos = Array.isArray(response.data) ? response.data : [];
          return this.photos;
        })
        .catch((error) => {
          console.error("Failed to load photos.json:", error);
          this.photos = [];
          return this.photos;
        });
    }

    return this.photosPromise;
  }

  ensureAllProductsLoaded() {
    if (this.allProducts.length > 0) {
      return Promise.resolve(this.allProducts);
    }

    return axios
      .get(`${config.baseUrl}/products`)
      .then((response) => {
        this.allProducts = Array.isArray(response.data) ? response.data : [];
        return this.allProducts;
      })
      .catch(() => this.allProducts);
  }

  hasPhoto(photo) {
    return Boolean(photo) && this.photos.includes(photo);
  }

  getSafePhotoName(photo) {
    return this.hasPhoto(photo) ? photo : "no-image.jpg";
  }

  resolveImageUrl(photo) {
    return `./images/products/${this.getSafePhotoName(photo)}`;
  }

  getProductById(productId) {
    const id = Number(productId);
    return (
      this.products.find((p) => p.productId === id) ||
      this.allProducts.find((p) => p.productId === id) ||
      null
    );
  }

  getProductNameById(productId) {
    const product = this.getProductById(productId);
    return product ? product.name : `Product #${productId}`;
  }

  addCategoryFilter(cat) {
    if (cat == 0) this.clearCategoryFilter();
    else this.filter.cat = cat;
  }

  addMinPriceFilter(price) {
    if (price == 0 || price === "") this.clearMinPriceFilter();
    else this.filter.minPrice = price;
  }

  addMaxPriceFilter(price) {
    if (price == 0 || price === "") this.clearMaxPriceFilter();
    else this.filter.maxPrice = price;
  }

  addSubcategoryFilter(subCategory) {
    if (!subCategory) this.clearSubcategoryFilter();
    else this.filter.subCategory = subCategory;
  }

  clearCategoryFilter() {
    this.filter.cat = undefined;
  }

  clearMinPriceFilter() {
    this.filter.minPrice = undefined;
  }

  clearMaxPriceFilter() {
    this.filter.maxPrice = undefined;
  }

  clearSubcategoryFilter() {
    this.filter.subCategory = undefined;
  }

  resetFilters() {
    this.clearCategoryFilter();
    this.clearMinPriceFilter();
    this.clearMaxPriceFilter();
    this.clearSubcategoryFilter();
  }

  hasActiveFilters() {
    return Boolean(
      this.filter.cat ||
      this.filter.minPrice ||
      this.filter.maxPrice ||
      this.filter.subCategory,
    );
  }

  search() {
    const url = `${config.baseUrl}/products${this.filter.queryString()}`;
    const requestId = ++this.searchRequestId;

    return Promise.all([this.ensurePhotosLoaded(), axios.get(url)])
      .then(([, response]) => {
        if (requestId !== this.searchRequestId) return this.products;

        const products = (
          Array.isArray(response.data) ? response.data : []
        ).map((product) => {
          const stockCount = Number(product.stock) || 0;
          const inStock = stockCount > 0;
          return {
            ...product,
            imageUrl: this.getSafePhotoName(product.imageUrl),
            formattedPrice: this.formatAmount(product.price),
            stockClass: inStock ? "in-stock" : "out-of-stock",
            stockLabel: inStock ? `In Stock: ${stockCount}` : "Out of Stock",
            canAddToCart: inStock,
            cannotAddToCart: !inStock,
          };
        });

        this.products = products;
        if (!this.hasActiveFilters()) {
          this.allProducts = products;
        }

        return templateBuilder
          .build("product", { products }, "content", () => this.enableButtons())
          .then(() => products);
      })
      .catch((error) => {
        const data = {
          error: "Searching products failed.",
        };

        templateBuilder.append("error", data, "errors");
        return [];
      });
  }

  enableButtons() {
    const buttons = [...document.querySelectorAll(".add-button")];

    if (userService.isLoggedIn()) {
      buttons.forEach((button) => {
        button.classList.remove("invisible");
      });
    } else {
      buttons.forEach((button) => {
        button.classList.add("invisible");
      });
    }
  }
}

productService = new ProductService();
