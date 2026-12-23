const navbar = document.querySelector("#navbar");
const navbarNav = document.querySelector(".navbar-nav");
const hamburger = document.querySelector("#hamburger-menu");
const navLinks = document.querySelectorAll(".nav-link");

const searchBtn = document.querySelector("#search");
const searchBox = document.querySelector("#search-box");
const searchInput = document.querySelector("#search-input");
const menuItems = document.querySelectorAll(".menu-isi");
const menuEmpty = document.querySelector("#menu-empty");
const menuSection = document.querySelector("#menu");

const cartBtn = document.querySelector("#shopping-cart");
const cartCount = document.querySelector("#cart-count");
const cartDrawer = document.querySelector("#cart-drawer");
const cartOverlay = document.querySelector("#cart-overlay");
const cartClose = document.querySelector("#cart-close");
const cartItemsEl = document.querySelector("#cart-items");
const cartEmpty = document.querySelector("#cart-empty");
const cartTotal = document.querySelector("#cart-total");
const cartClear = document.querySelector("#cart-clear");

const contactForm = document.querySelector("#contact-form");
const toast = document.querySelector("#toast");
const yearEl = document.querySelector("#year");

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let toastTimer;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
}

function closeNav() {
  navbarNav.classList.remove("active");
  hamburger.setAttribute("aria-expanded", "false");
  hamburger.setAttribute("aria-label", "Buka menu navigasi");
}

hamburger.addEventListener("click", () => {
  const isOpen = navbarNav.classList.toggle("active");
  hamburger.setAttribute("aria-expanded", String(isOpen));
  hamburger.setAttribute("aria-label", isOpen ? "Tutup menu navigasi" : "Buka menu navigasi");
  if (isOpen) toggleSearch(false);
});

navLinks.forEach((link) => link.addEventListener("click", closeNav));

document.addEventListener("click", (e) => {
  if (!hamburger.contains(e.target) && !navbarNav.contains(e.target)) {
    closeNav();
  }
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 768) closeNav();
});

let searchScrolled = false;

function filterMenu(query) {
  const keyword = query.trim().toLowerCase();
  let visibleCount = 0;

  menuItems.forEach((item) => {
    const name = item.querySelector(".menu-nama").textContent.toLowerCase();
    const isMatch = !keyword || name.includes(keyword);
    item.classList.toggle("hidden", !isMatch);
    if (isMatch) visibleCount += 1;
  });

  menuEmpty.classList.toggle("hidden", visibleCount > 0);

  if (keyword && !searchScrolled) {
    searchScrolled = true;
    menuSection.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  }
  if (!keyword) searchScrolled = false;
}

function resetSearch() {
  searchInput.value = "";
  filterMenu("");
}

function toggleSearch(forceOpen) {
  const isOpen =
    typeof forceOpen === "boolean" ? forceOpen : !searchBox.classList.contains("active");
  searchBox.classList.toggle("active", isOpen);
  searchBtn.classList.toggle("active", isOpen);
  searchBtn.setAttribute("aria-expanded", String(isOpen));

  if (isOpen) {
    closeNav();
    searchInput.focus();
  } else {
    resetSearch();
  }
}

searchBtn.addEventListener("click", () => toggleSearch());
searchInput.addEventListener("input", () => filterMenu(searchInput.value));
searchBox.addEventListener("submit", (e) => e.preventDefault());

let cart = [];
try {
  const savedCart = JSON.parse(localStorage.getItem("pawon-cart"));
  if (Array.isArray(savedCart)) {
    cart = savedCart.filter(
      (item) =>
        item &&
        typeof item.nama === "string" &&
        typeof item.harga === "number" &&
        item.harga > 0 &&
        typeof item.qty === "number" &&
        item.qty > 0
    );
  }
} catch (error) {
  cart = [];
}

function formatHarga(amount) {
  if (amount >= 1000 && amount % 1000 === 0) {
    return `IDR ${(amount / 1000).toLocaleString("id-ID")}k`;
  }
  return `IDR ${amount.toLocaleString("id-ID")}`;
}

function saveCart() {
  try {
    localStorage.setItem("pawon-cart", JSON.stringify(cart));
  } catch (error) {
    cart = [];
  }
}

function updateCart() {
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.harga * item.qty, 0);

  cartCount.textContent = String(totalQty);
  cartCount.classList.toggle("hidden", totalQty === 0);
  cartTotal.textContent = formatHarga(totalPrice);
  cartEmpty.classList.toggle("hidden", cart.length > 0);
  cartItemsEl.innerHTML = "";

  cart.forEach((item) => {
    const li = document.createElement("li");
    li.className = "cart-item";

    const info = document.createElement("div");
    info.className = "cart-item-info";

    const name = document.createElement("p");
    name.className = "cart-item-name";
    name.textContent = item.nama;

    const qty = document.createElement("p");
    qty.className = "cart-item-qty";
    qty.textContent = `${item.qty} x ${formatHarga(item.harga)}`;

    info.append(name, qty);

    const right = document.createElement("div");
    right.className = "cart-item-right";

    const price = document.createElement("span");
    price.className = "cart-item-price";
    price.textContent = formatHarga(item.harga * item.qty);

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "cart-item-remove";
    removeBtn.dataset.nama = item.nama;
    removeBtn.setAttribute("aria-label", `Hapus ${item.nama} dari keranjang`);
    removeBtn.textContent = "×";

    right.append(price, removeBtn);
    li.append(info, right);
    cartItemsEl.append(li);
  });

  saveCart();
}

function addToCart(nama, harga) {
  const existing = cart.find((item) => item.nama === nama);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ nama, harga, qty: 1 });
  }
  updateCart();
  showToast(`${nama} ditambahkan ke keranjang`);
}

document.querySelectorAll(".btn-tambah").forEach((button) => {
  button.addEventListener("click", () => {
    addToCart(button.dataset.nama, Number(button.dataset.harga));
  });
});

cartItemsEl.addEventListener("click", (e) => {
  const removeBtn = e.target.closest(".cart-item-remove");
  if (!removeBtn) return;
  const nama = removeBtn.dataset.nama;
  cart = cart.filter((item) => item.nama !== nama);
  updateCart();
  showToast(`${nama} dihapus dari keranjang`);
});

function openCart() {
  closeNav();
  toggleSearch(false);
  cartDrawer.classList.add("active");
  cartOverlay.classList.add("active");
  cartDrawer.setAttribute("aria-hidden", "false");
  document.body.classList.add("no-scroll");
}

function closeCart() {
  cartDrawer.classList.remove("active");
  cartOverlay.classList.remove("active");
  cartDrawer.setAttribute("aria-hidden", "true");
  document.body.classList.remove("no-scroll");
}

cartBtn.addEventListener("click", openCart);
cartClose.addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);

cartClear.addEventListener("click", () => {
  if (cart.length === 0) {
    showToast("Keranjang masih kosong");
    return;
  }
  cart = [];
  updateCart();
  showToast("Keranjang dikosongkan");
});

document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if (cartDrawer.classList.contains("active")) {
    closeCart();
  } else if (searchBox.classList.contains("active")) {
    toggleSearch(false);
  } else {
    closeNav();
  }
});

contactForm.addEventListener("submit", (e) => {
  e.preventDefault();
  showToast("Terima kasih! Pesanmu sudah terkirim.");
  contactForm.reset();
});

document.querySelectorAll('a[href="#"]').forEach((link) => {
  link.addEventListener("click", (e) => e.preventDefault());
});

yearEl.textContent = String(new Date().getFullYear());

const sections = document.querySelectorAll("section[id]");

function updateOnScroll() {
  navbar.classList.toggle("scrolled", window.scrollY > 20);

  const scrollPos = window.scrollY + 140;
  let currentSection = "home";

  sections.forEach((section) => {
    if (scrollPos >= section.offsetTop) currentSection = section.id;
  });

  navLinks.forEach((link) => {
    link.classList.toggle("active", link.getAttribute("href") === `#${currentSection}`);
  });
}

window.addEventListener("scroll", updateOnScroll, { passive: true });
updateOnScroll();

updateCart();

const revealTargets = document.querySelectorAll(
  ".about .row, .menu-intro, .menu .row, .contact-intro, .contact .row"
);

if (!reduceMotion && "IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );

  revealTargets.forEach((el, index) => {
    el.classList.add("reveal");
    el.style.transitionDelay = `${Math.min(index % 6, 5) * 60}ms`;
    observer.observe(el);
  });
}
