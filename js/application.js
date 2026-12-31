let priceSearchTimer = null;

function showLoginForm() {
    templateBuilder.build('login-form', {}, 'login');
}

function hideModalForm() {
    templateBuilder.clear('login');
}

function login() {
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    userService.login(username, password);
    hideModalForm();
}

function showProductImage(productId) {
    const product = productService.getProductById(productId);
    if (!product) return;

    showImageDetailForm(product.name, productService.resolveImageUrl(product.imageUrl));
}

function showImageDetailForm(product, imageUrl) {
    const imageDetail = {
        name: product,
        imageUrl: imageUrl
    };

    templateBuilder.build('image-detail', imageDetail, 'login');
}

function loadHome() {
    productService.resetFilters();

    return templateBuilder.build('home', {}, 'main')
        .then(() => Promise.all([
            categoryService.getAllCategories(loadCategories),
            productService.search().then(products => {
                loadSubcategories(products);
                configurePriceSliders(products);
            })
        ]));
}

function editProfile() {
    profileService.loadProfile();
}

function saveProfile() {
    const firstName = document.getElementById("firstName").value;
    const lastName = document.getElementById("lastName").value;
    const phone = document.getElementById("phone").value;
    const email = document.getElementById("email").value;
    const address = document.getElementById("address").value;
    const city = document.getElementById("city").value;
    const state = document.getElementById("state").value;
    const zip = document.getElementById("zip").value;

    const profile = {
        firstName,
        lastName,
        phone,
        email,
        address,
        city,
        state,
        zip
    };

    profileService.updateProfile(profile);
}

function showCart() {
    cartService.loadCartPage();
}

function clearCart() {
    cartService.clearCart();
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

    label.innerText = minVal;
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

    label.innerText = maxVal;
    productService.addMaxPriceFilter(maxVal < sliderMax ? maxVal : "");
    schedulePriceSearch();
}

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        hideModalForm();
    }
});

document.addEventListener('DOMContentLoaded', () => {
    userService.setHeaderLogin()
        .then(() => {
            if (userService.isLoggedIn()) {
                return cartService.loadCart();
            }
        });

    loadHome();
});