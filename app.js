
const cfg = window.NEXORA_CONFIG || {};
const money = n => "৳" + Number(n || 0).toLocaleString("en-BD");

const demoProducts = [
  {
    id: "demo1",
    name: "NEXORA Featured Smartphone",
    category: "Smartphones",
    price: 28990,
    old_price: 32990,
    description: "Demo product — replace from Admin Dashboard.",
    image_url: "",
    stock: 8
  },
  {
    id: "demo2",
    name: "Everyday Smartwatch",
    category: "Smartwatches",
    price: 3990,
    old_price: 4990,
    description: "Demo product — replace from Admin Dashboard.",
    image_url: "",
    stock: 12
  },
  {
    id: "demo3",
    name: "Wireless Audio Buds",
    category: "Audio",
    price: 2490,
    old_price: 2990,
    description: "Demo product — replace from Admin Dashboard.",
    image_url: "",
    stock: 15
  },
  {
    id: "demo4",
    name: "Fast Charging Adapter",
    category: "Accessories",
    price: 1290,
    old_price: 1590,
    description: "Demo product — replace from Admin Dashboard.",
    image_url: "",
    stock: 20
  }
];

let products = [...demoProducts];
let cart = [];
let sb = null;

if (
  cfg.SUPABASE_URL &&
  cfg.SUPABASE_ANON_KEY &&
  window.supabase
) {
  sb = window.supabase.createClient(
    cfg.SUPABASE_URL,
    cfg.SUPABASE_ANON_KEY
  );
}

const $ = selector => document.querySelector(selector);

function toast(message) {
  const t = $("#toast");
  if (!t) {
    alert(message);
    return;
  }

  t.textContent = message;
  t.classList.add("show");

  setTimeout(() => {
    t.classList.remove("show");
  }, 2600);
}

function showModal(id) {
  const modal = document.getElementById(id);
  if (modal) modal.classList.add("show");
}

function closeModal(id) {
  const modal = document.getElementById(id);
  if (modal) modal.classList.remove("show");
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));
}

/* MODAL CONTROLS */

document.querySelectorAll("[data-close]").forEach(button => {
  button.addEventListener("click", () => {
    closeModal(button.dataset.close);
  });
});

document.querySelectorAll(".modal-backdrop").forEach(modal => {
  modal.addEventListener("click", event => {
    if (event.target === modal) {
      modal.classList.remove("show");
    }
  });
});

/* PRODUCT LOADING */

async function loadProducts() {
  if (sb) {
    try {
      const { data, error } = await sb
        .from("products")
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Product loading error:", error.message);
      } else if (data && data.length) {
        products = data;
      }
    } catch (error) {
      console.error("Product loading failed:", error);
    }
  }

  renderProducts();
  updateHeroImage();
}

function updateHeroImage() {
  const heroImage = $("#heroProductImage");
  const product = products.find(p => p.image_url);

  if (!heroImage || !product) return;

  if (heroImage.tagName.toLowerCase() === "img") {
    heroImage.src = product.image_url;
    heroImage.alt = product.name || "NEXORA featured product";
  } else {
    heroImage.style.backgroundImage =
      `url("${String(product.image_url).replace(/"/g, "%22")}")`;
  }
}

function renderProducts() {
  const grid = $("#productGrid");
  if (!grid) return;

  const term = ($("#productSearch")?.value || "").toLowerCase().trim();
  const category = $("#categoryFilter")?.value || "";

  const filteredProducts = products.filter(product => {
    const matchesCategory =
      !category || product.category === category;

    const searchableText =
      `${product.name || ""} ${product.category || ""}`.toLowerCase();

    return matchesCategory && searchableText.includes(term);
  });

  if (!filteredProducts.length) {
    grid.innerHTML =
      '<p class="loading">No products found. Try another search.</p>';
    return;
  }

  grid.innerHTML = filteredProducts.map(product => `
    <article class="product-card">
      <div class="product-image">
        ${
          product.image_url
            ? `<img src="${escapeHtml(product.image_url)}"
                alt="${escapeHtml(product.name)}"
                loading="lazy">`
            : "▯"
        }

        ${
          product.old_price && Number(product.old_price) > Number(product.price)
            ? '<span class="sale-label">SPECIAL PRICE</span>'
            : ""
        }
      </div>

      <div class="product-info">
        <small>${escapeHtml(product.category || "GADGETS")}</small>

        <h3>${escapeHtml(product.name)}</h3>

        <div class="price-line">
          <b>${money(product.price)}</b>

          ${
            product.old_price && Number(product.old_price) > Number(product.price)
              ? `<del>${money(product.old_price)}</del>`
              : ""
          }
        </div>

        <button
          class="add-btn"
          data-add="${escapeHtml(product.id)}"
          type="button">
          ADD TO CART +
        </button>
      </div>
    </article>
  `).join("");

  grid.querySelectorAll("[data-add]").forEach(button => {
    button.addEventListener("click", () => {
      addToCart(button.dataset.add);
    });
  });
}

/* CART SYSTEM */

function addToCart(id) {
  const product = products.find(
    item => String(item.id) === String(id)
  );

  if (!product) return;

  const existing = cart.find(
    item => String(item.id) === String(id)
  );

  if (existing) {
    existing.qty++;
  } else {
    cart.push({
      ...product,
      qty: 1
    });
  }

  renderCart();
  toast("Added to your cart");
}

function renderCart() {
  const cartCount = $("#cartCount");
  const cartItems = $("#cartItems");
  const cartTotal = $("#cartTotal");

  const totalQuantity = cart.reduce(
    (sum, item) => sum + item.qty,
    0
  );

  const totalPrice = cart.reduce(
    (sum, item) => sum + Number(item.price || 0) * item.qty,
    0
  );

  if (cartCount) cartCount.textContent = totalQuantity;
  if (cartTotal) cartTotal.textContent = money(totalPrice);

  if (!cartItems) return;

  if (!cart.length) {
    cartItems.innerHTML =
      '<p class="fine-print">Your cart is empty.</p>';
    return;
  }

  cartItems.innerHTML = cart.map(product => `
    <div class="cart-row">
      <span>
        ${escapeHtml(product.name)} × ${product.qty}
      </span>

      <span>
        ${money(Number(product.price || 0) * product.qty)}

        <button
          type="button"
          data-remove="${escapeHtml(product.id)}">
          Remove
        </button>
      </span>
    </div>
  `).join("");

  cartItems.querySelectorAll("[data-remove]").forEach(button => {
    button.addEventListener("click", () => {
      cart = cart.filter(
        item => String(item.id) !== button.dataset.remove
      );

      renderCart();
    });
  });
}

$("#cartOpen")?.addEventListener("click", () => {
  renderCart();
  showModal("cartModal");
});

$("#checkoutBtn")?.addEventListener("click", () => {
  if (!cart.length) {
    toast("Your cart is empty");
    return;
  }

  closeModal("cartModal");
  showModal("checkoutModal");
});

/* CHECKOUT AND ORDER SYSTEM */

$("#checkoutForm")?.addEventListener("submit", async event => {
  event.preventDefault();

  if (!cart.length) {
    toast("Your cart is empty");
    return;
  }

  const form = event.currentTarget;
  const formData = new FormData(form);

  const deliveryArea = String(
    formData.get("delivery_area") || ""
  ).trim();

  const address = String(
    formData.get("address") || ""
  ).trim();

  const completeAddress = [deliveryArea, address]
    .filter(Boolean)
    .join(", ");

  const order = {
    customer_name: String(formData.get("name") || "").trim(),
    phone: String(formData.get("phone") || "").trim(),
    address: completeAddress,
    payment_method: formData.get("payment"),

    items: cart.map(product => ({
      product_id: product.id,
      name: product.name,
      qty: product.qty,
      unit_price: Number(product.price || 0)
    })),

    total: cart.reduce(
      (sum, product) =>
        sum + Number(product.price || 0) * product.qty,
      0
    ),

    status: "pending"
  };

  if (!order.customer_name || !order.phone || !order.address) {
    toast("Please complete all required details.");
    return;
  }

  const submitButton = form.querySelector(
    'button[type="submit"]'
  );

  if (submitButton) submitButton.disabled = true;

  try {
    if (sb) {
      const { error } = await sb
        .from("orders")
        .insert(order);

      if (error) {
        console.error("Order error:", error);
        toast("Order could not be submitted. Please contact support.");
        return;
      }
    } else if (cfg.WHATSAPP_NUMBER) {
      const message = [
        "NEXORA NEW ORDER",
        `Name: ${order.customer_name}`,
        `Phone: ${order.phone}`,
        `Address: ${order.address}`,
        `Payment: ${order.payment_method}`,
        `Total: ${money(order.total)}`,
        "",
        "Products:",
        ...order.items.map(item =>
          `${item.name} x ${item.qty} - ${money(item.unit_price * item.qty)}`
        )
      ].join("\n");

      window.open(
        `https://wa.me/${cfg.WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,
        "_blank"
      );
    } else {
      toast("Please configure Supabase or WhatsApp first.");
      return;
    }

    cart = [];
    renderCart();
    form.reset();
    closeModal("checkoutModal");
    toast("Order request submitted");

  } catch (error) {
    console.error("Checkout failed:", error);
    toast("Something went wrong. Please try again.");
  } finally {
    if (submitButton) submitButton.disabled = false;
  }
});

/* CUSTOMER COMPLAINT SYSTEM */

$("#complaintOpen")?.addEventListener("click", () => {
  showModal("complaintModal");
});

$("#complaintForm")?.addEventListener("submit", async event => {
  event.preventDefault();

  const form = event.currentTarget;
  const formData = new FormData(form);

  const record = {
    name: String(formData.get("name") || "").trim(),
    phone: String(formData.get("phone") || "").trim(),
    message: String(formData.get("message") || "").trim()
  };

  if (!record.name || !record.phone || !record.message) {
    toast("Please complete all required details.");
    return;
  }

  try {
    if (sb) {
      const { error } = await sb
        .from("complaints")
        .insert(record);

      if (error) {
        console.error("Complaint error:", error);
        toast("Could not send. Please contact us on WhatsApp.");
        return;
      }
    } else if (cfg.WHATSAPP_NUMBER) {
      const message = [
        "NEXORA CUSTOMER MESSAGE",
        record.name,
        record.phone,
        record.message
      ].join("\n");

      window.open(
        `https://wa.me/${cfg.WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,
        "_blank"
      );
    } else {
      toast("Please configure support contact first.");
      return;
    }

    form.reset();
    closeModal("complaintModal");
    toast("Thank you. Your message has been sent.");

  } catch (error) {
    console.error("Complaint submission failed:", error);
    toast("Something went wrong. Please try again.");
  }
});

/* SEARCH AND CATEGORY FILTER */

$("#productSearch")?.addEventListener("input", renderProducts);

$("#categoryFilter")?.addEventListener("change", renderProducts);

document.querySelectorAll("[data-category]").forEach(button => {
  button.addEventListener("click", () => {
    const categoryFilter = $("#categoryFilter");

    if (!categoryFilter) return;

    categoryFilter.value = button.dataset.category;
    renderProducts();

    $("#products")?.scrollIntoView({
      behavior: "smooth"
    });
  });
});

/* MOBILE NAVIGATION */

$("#menuToggle")?.addEventListener("click", () => {
  $(".desktop-nav")?.classList.toggle("open");
});

document.querySelectorAll(".desktop-nav a").forEach(link => {
  link.addEventListener("click", () => {
    $(".desktop-nav")?.classList.remove("open");
  });
});

/* SEARCH BUTTON */

$("#searchToggle")?.addEventListener("click", () => {
  $("#productSearch")?.focus();

  $("#products")?.scrollIntoView({
    behavior: "smooth"
  });
});

/* SOCIAL AND CONTACT LINKS */

const socialLinks = {
  whatsappLink: cfg.WHATSAPP_NUMBER
    ? `https://wa.me/${cfg.WHATSAPP_NUMBER}`
    : "#",

  facebookLink: cfg.FACEBOOK_URL || "#",
  instagramLink: cfg.INSTAGRAM_URL || "#",
  youtubeLink: cfg.YOUTUBE_URL || "#"
};

Object.entries(socialLinks).forEach(([id, url]) => {
  const link = document.getElementById(id);

  if (link) {
    link.href = url;

    if (url !== "#") {
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    }
  }
});

/* CURRENT YEAR */

const yearElement = $("#year");

if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}

/* HERO SLIDER */

(function setupHeroSlider() {
  const slides = [
    ...document.querySelectorAll(".hero-slide, [data-hero-slide]")
  ];

  if (!slides.length) return;

  let currentSlide = 0;
  let sliderTimer;

  function showSlide(index) {
    currentSlide = (index + slides.length) % slides.length;

    slides.forEach((slide, i) => {
      slide.classList.toggle("active", i === currentSlide);
      slide.classList.toggle("is-active", i === currentSlide);
    });

    document.querySelectorAll("[data-slide-to]").forEach((dot, i) => {
      dot.classList.toggle("active", i === currentSlide);
      dot.setAttribute(
        "aria-current",
        i === currentSlide ? "true" : "false"
      );
    });
  }

  function startSlider() {
    clearInterval(sliderTimer);

    if (slides.length > 1) {
      sliderTimer = setInterval(() => {
        showSlide(currentSlide + 1);
      }, 5000);
    }
  }

  document.querySelectorAll(
    "[data-slider-next]"
  ).forEach(button => {
    button.addEventListener("click", () => {
      showSlide(currentSlide + 1);
      startSlider();
    });
  });

  document.querySelectorAll(
    "[data-slider-prev]"
  ).forEach(button => {
    button.addEventListener("click", () => {
      showSlide(currentSlide - 1);
      startSlider();
    });
  });

  document.querySelectorAll("[data-slide-to]").forEach(button => {
    button.addEventListener("click", () => {
      const index = Number(button.dataset.slideTo);

      if (Number.isInteger(index)) {
        showSlide(index);
        startSlider();
      }
    });
  });

  showSlide(0);
  startSlider();
})();

/* SCROLL REVEAL ANIMATION */

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12
  });

  document.querySelectorAll(".reveal").forEach(element => {
    observer.observe(element);
  });
} else {
  document.querySelectorAll(".reveal").forEach(element => {
    element.classList.add("visible");
  });
}

/* START WEBSITE */

loadProducts();
