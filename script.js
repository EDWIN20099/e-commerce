const productList = document.getElementById("product-list");
const productDetail = document.getElementById("product-detail");
const cartPage = document.getElementById("cart-page");
const cartItems = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");
const cartButton = document.getElementById("cart-button");
const backToProductsButton = document.getElementById("back-to-products");

// Elemen untuk notifikasi kustom
const customNotificationOverlay = document.getElementById('customNotificationOverlay');
const notificationMessage = document.getElementById('notificationMessage');
const notificationOkBtn = document.getElementById('notificationOkBtn');


let cart = []; // Deklarasi variabel keranjang

// --- Fungsi untuk mengelola LocalStorage ---

// Fungsi untuk memuat keranjang dari LocalStorage
function loadCartFromLocalStorage() {
    const storedCart = localStorage.getItem('shoppingCart');
    if (storedCart) {
        try {
            // Mengubah string JSON menjadi array JavaScript
            cart = JSON.parse(storedCart);
            updateCartCount(); // Perbarui jumlah item di keranjang setelah memuat
        } catch (e) {
            console.error("Error parsing cart from LocalStorage:", e);
            cart = []; // Jika ada error, inisialisasi keranjang kosong
            localStorage.removeItem('shoppingCart'); // Hapus data rusak
        }
    }
}

// Fungsi untuk menyimpan keranjang ke LocalStorage
function saveCartToLocalStorage() {
    // Mengubah array JavaScript menjadi string JSON sebelum disimpan
    localStorage.setItem('shoppingCart', JSON.stringify(cart));
}

// --- Event Listeners ---
if (cartButton) {
    cartButton.addEventListener("click", showCart);
}

if (backToProductsButton) {
    backToProductsButton.addEventListener("click", showProducts);
}

// Event listener untuk tombol OK notifikasi kustom
if (notificationOkBtn) {
    notificationOkBtn.addEventListener('click', function() {
        customNotificationOverlay.style.display = 'none'; // Menyembunyikan notifikasi
    });
}

// --- Core Functions ---

async function fetchProducts() {
    try {
        const res = await fetch("https://fakestoreapi.com/products");
        if (!res.ok) {
            throw new Error(`HTTP error! status: ${res.status}`);
        }
        const products = await res.json();
        renderProducts(products);
    } catch (error) {
        console.error("Error fetching products:", error);
        if (productList) {
            productList.innerHTML = "<p>Failed to load products. Please try again later.</p>";
        }
    }
}

function renderProducts(products) {
    if (!productList) return;
    productList.innerHTML = "";
    products.forEach((product) => {
        const div = document.createElement("div");
        div.className = "product";
        div.innerHTML = `
            <img src="${product.image}" alt="${product.title}" />
            <h4>${product.title}</h4>
            <p>$${product.price}</p>
        `;
        div.addEventListener("click", () => showDetail(product));
        productList.appendChild(div);
    });
}

function showDetail(product) {
    if (productList) productList.style.display = "none";
    if (cartPage) cartPage.style.display = "none";
    if (productDetail) {
        productDetail.style.display = "block";
        productDetail.innerHTML = `
            <h2>${product.title}</h2>
            <img src="${product.image}" width="150" alt="${product.title}"/>
            <p>${product.description}</p>
            <h3>$${product.price}</h3>
            <button id="addToCartDetailBtn">+ Tambah ke Keranjang</button>
            <button class="back-btn" onclick="showProducts()">← Kembali</button>
        `;
        document.getElementById("addToCartDetailBtn").addEventListener("click", () => {
            addToCart(product);
        });
    }
}

function showProducts() {
    if (productDetail) productDetail.style.display = "none";
    if (cartPage) cartPage.style.display = "none";
    if (productList) productList.style.display = "flex";
}

function showCart() {
    if (productDetail) productDetail.style.display = "none";
    if (productList) productList.style.display = "none";
    if (cartPage) cartPage.style.display = "block";
    renderCart();
}

function addToCart(product) {
    const existingItem = cart.find(item => item.id === product.id);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        const newItem = {...product, quantity: 1 };
        cart.push(newItem);
    }

    updateCartCount();
    saveCartToLocalStorage(); // Simpan keranjang setiap kali ada perubahan

    // Ganti alert() dengan notifikasi kustom
    if (notificationMessage && customNotificationOverlay) {
        notificationMessage.textContent = `${product.title} ditambahkan ke keranjang!`;
        customNotificationOverlay.style.display = 'flex'; // Tampilkan overlay
    }
}

function renderCart() {
    if (!cartItems) return;
    cartItems.innerHTML = "";
    if (cart.length === 0) {
        cartItems.innerHTML = "<p>Keranjang kosong</p>";
        return;
    }

    let totalPrice = 0;

    cart.forEach((item) => {
        const div = document.createElement("div");
        div.className = "cart-item";
        div.innerHTML = `
            <img src="${item.image}" alt="${item.title}" />
            <h4>${item.title}</h4>
            <p>Harga: $${item.price.toFixed(2)}</p>
            <p>Jumlah: ${item.quantity}</p>
            <p>Total: $${(item.price * item.quantity).toFixed(2)}</p>
            <button class="remove-from-cart" data-id="${item.id}">Hapus</button>
        `;
        cartItems.appendChild(div);
        totalPrice += item.price * item.quantity;
    });

    const totalDiv = document.createElement("div");
    totalDiv.className = "cart-total";
    totalDiv.innerHTML = `<h3>Total Keranjang: $${totalPrice.toFixed(2)}</h3>`;
    cartItems.appendChild(totalDiv);

    document.querySelectorAll(".remove-from-cart").forEach(button => {
        button.addEventListener("click", (event) => {
            const productId = parseInt(event.target.dataset.id);
            removeFromCart(productId);
        });
    });
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCartCount();
    saveCartToLocalStorage(); // Simpan keranjang setelah item dihapus
    renderCart();
}

function updateCartCount() {
    if (cartCount) {
        cartCount.innerText = cart.reduce((total, item) => total + item.quantity, 0);
    }
}

// --- Inisialisasi Awal ---
// Muat keranjang dari LocalStorage saat aplikasi dimuat
loadCartFromLocalStorage();
// Kemudian, ambil dan tampilkan produk
fetchProducts();