/* DogMart — simple static demo store.
   - Uses Dog CEO random image API: https://dog.ceo/dog-api/
   - Falls back to placedog.net if needed.
*/

const DOGS = [
  { id: "dm-001", name: "Milo", breed: "Golden Retriever", ageMonths: 6, sex: "Male", price: 1250, traits: ["Gentle", "Family-friendly"] },
  { id: "dm-002", name: "Luna", breed: "Labrador Mix", ageMonths: 10, sex: "Female", price: 980, traits: ["Smart", "Playful"] },
  { id: "dm-003", name: "Koda", breed: "Shiba Inu", ageMonths: 14, sex: "Male", price: 1400, traits: ["Curious", "Clean"] },
  { id: "dm-004", name: "Daisy", breed: "Cavalier Spaniel", ageMonths: 8, sex: "Female", price: 1550, traits: ["Sweet", "Cuddly"] },
  { id: "dm-005", name: "Rocky", breed: "German Shepherd", ageMonths: 12, sex: "Male", price: 1325, traits: ["Loyal", "Active"] },
  { id: "dm-006", name: "Pepper", breed: "Poodle", ageMonths: 9, sex: "Female", price: 1600, traits: ["Hypoallergenic*", "Trainable"] },
  { id: "dm-007", name: "Ollie", breed: "Corgi", ageMonths: 7, sex: "Male", price: 1500, traits: ["Goofy", "Compact"] },
  { id: "dm-008", name: "Nala", breed: "Husky Mix", ageMonths: 16, sex: "Female", price: 1100, traits: ["Talkative", "Energetic"] },
  { id: "dm-009", name: "Finn", breed: "Beagle", ageMonths: 11, sex: "Male", price: 975, traits: ["Scent-hound", "Friendly"] },
];

const STORAGE_KEY = "dogmart_cart_v1";

const $ = (sel) => document.querySelector(sel);
const money = (n) => `$${n.toLocaleString("en-US")}`;
const ageLabel = (months) => (months < 12 ? `${months} mo` : `${Math.floor(months / 12)} yr ${months % 12 ? `${months % 12} mo` : ""}`.trim());

function placedogFallbackUrl(seed = "dog") {
  // A simple, stable fallback image URL (seeded).
  const w = 900;
  const h = 650;
  const safe = encodeURIComponent(seed);
  return `https://placedog.net/${w}/${h}?random&${safe}`;
}

async function fetchRandomDogUrls(count) {
  // Dog CEO can return a single url (string) or an array depending on endpoint.
  // We'll use the /images/random/{n} endpoint.
  const url = `https://dog.ceo/api/breeds/image/random/${count}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const res = await fetch(url, { signal: controller.signal, cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (!data || data.status !== "success" || !Array.isArray(data.message)) throw new Error("Unexpected response");
    return data.message;
  } catch {
    return [];
  } finally {
    clearTimeout(timeout);
  }
}

function loadCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((x) => x && typeof x.id === "string");
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
}

function getCartCount(cart) {
  return cart.length;
}

function getCartTotal(cart) {
  return cart.reduce((sum, item) => sum + (item.price || 0), 0);
}

function setCartCount(cart) {
  $("#cartCount").textContent = String(getCartCount(cart));
}

function openCart() {
  const dialog = $("#cartDialog");
  const backdrop = $("#modalBackdrop");
  backdrop.hidden = false;
  dialog.showModal();
}

function closeCart() {
  const dialog = $("#cartDialog");
  const backdrop = $("#modalBackdrop");
  dialog.close();
  backdrop.hidden = true;
}

function renderFeatured(dog, imgUrl, cart) {
  $("#featuredImg").src = imgUrl || placedogFallbackUrl(dog.id);
  $("#featuredPrice").textContent = money(dog.price);

  const meta = $("#featuredMeta");
  meta.textContent = "";
  meta.append(
    chip(`${dog.breed}`),
    chip(`${ageLabel(dog.ageMonths)}`),
    chip(`${dog.sex}`),
    chip(`${dog.traits[0] || "Great companion"}`)
  );

  $("#featuredAddBtn").onclick = () => {
    addToCart(dog, imgUrl, cart);
  };
}

function chip(text) {
  const el = document.createElement("div");
  el.className = "chip";
  el.textContent = text;
  return el;
}

function badge(text) {
  const el = document.createElement("div");
  el.className = "badge";
  el.textContent = text;
  return el;
}

function card(dog, imgUrl, cart) {
  const root = document.createElement("article");
  root.className = "card";

  const media = document.createElement("div");
  media.className = "card-media";
  const img = document.createElement("img");
  img.loading = "lazy";
  img.alt = `Photo of ${dog.name} (random dog photo)`;
  img.width = 900;
  img.height = 675;
  img.src = imgUrl || placedogFallbackUrl(dog.id);
  media.appendChild(img);

  const body = document.createElement("div");
  body.className = "card-body";

  const titleRow = document.createElement("div");
  titleRow.className = "card-title";

  const left = document.createElement("div");
  const name = document.createElement("div");
  name.className = "dog-name";
  name.textContent = dog.name;
  const sub = document.createElement("div");
  sub.className = "dog-sub";
  sub.textContent = `${dog.breed} • ${ageLabel(dog.ageMonths)} • ${dog.sex}`;
  left.append(name, sub);

  const right = document.createElement("div");
  right.appendChild(badge(money(dog.price)));

  titleRow.append(left, right);

  const chips = document.createElement("div");
  chips.className = "meta-row";
  (dog.traits || []).slice(0, 3).forEach((t) => chips.appendChild(chip(t)));

  const actions = document.createElement("div");
  actions.className = "card-actions";
  const add = document.createElement("button");
  add.className = "btn btn-primary";
  add.type = "button";
  add.textContent = "Add to cart";
  add.onclick = () => addToCart(dog, imgUrl, cart);

  const quick = document.createElement("button");
  quick.className = "btn btn-ghost";
  quick.type = "button";
  quick.textContent = "Quick view";
  quick.onclick = () => {
    const msg =
      `${dog.name} — ${dog.breed}\n` +
      `Age: ${ageLabel(dog.ageMonths)}\n` +
      `Traits: ${(dog.traits || []).join(", ") || "—"}\n` +
      `Price: ${money(dog.price)}\n\n` +
      `Note: This is a demo listing.`;
    window.alert(msg);
  };

  actions.append(add, quick);
  body.append(titleRow, chips, actions);
  root.append(media, body);
  return root;
}

function addToCart(dog, imgUrl, cart) {
  // Prevent duplicates (one-of-each dog).
  if (cart.some((x) => x.id === dog.id)) {
    window.alert("Already in your cart.");
    return;
  }
  const map = window.__DOGMART_IMG_BY_ID;
  const bestImgUrl = imgUrl || (map && map.get(dog.id)) || "";
  cart.push({
    id: dog.id,
    name: dog.name,
    breed: dog.breed,
    ageMonths: dog.ageMonths,
    sex: dog.sex,
    price: dog.price,
    imgUrl: bestImgUrl || placedogFallbackUrl(dog.id),
  });
  saveCart(cart);
  setCartCount(cart);
  renderCart(cart);
}

function removeFromCart(id, cart) {
  const idx = cart.findIndex((x) => x.id === id);
  if (idx >= 0) cart.splice(idx, 1);
  saveCart(cart);
  setCartCount(cart);
  renderCart(cart);
}

function renderCart(cart) {
  const list = $("#cartList");
  list.textContent = "";

  if (cart.length === 0) {
    const empty = document.createElement("div");
    empty.className = "muted";
    empty.textContent = "Your cart is empty. Add a pup to reserve it (demo).";
    list.appendChild(empty);
  } else {
    cart.forEach((item) => {
      const row = document.createElement("div");
      row.className = "cart-item";

      const thumb = document.createElement("div");
      thumb.className = "thumb";
      const img = document.createElement("img");
      img.loading = "lazy";
      img.alt = `Photo of ${item.name}`;
      img.width = 172;
      img.height = 128;
      img.src = item.imgUrl || placedogFallbackUrl(item.id);
      thumb.appendChild(img);

      const mid = document.createElement("div");
      const title = document.createElement("div");
      title.className = "cart-title";
      title.textContent = item.name;
      const sub = document.createElement("div");
      sub.className = "cart-sub";
      sub.textContent = `${item.breed} • ${ageLabel(item.ageMonths)} • ${item.sex}`;
      mid.append(title, sub);

      const actions = document.createElement("div");
      actions.className = "cart-actions";
      const price = document.createElement("div");
      price.className = "cart-price";
      price.textContent = money(item.price || 0);
      const remove = document.createElement("button");
      remove.className = "btn link-danger";
      remove.type = "button";
      remove.textContent = "Remove";
      remove.onclick = () => removeFromCart(item.id, cart);
      actions.append(price, remove);

      row.append(thumb, mid, actions);
      list.appendChild(row);
    });
  }

  $("#cartItemsLabel").textContent = String(cart.length);
  $("#cartTotal").textContent = money(getCartTotal(cart));
}

function getFilteredAndSortedDogs(dogs) {
  const maxPriceRaw = $("#maxPriceInput").value;
  const maxPrice = maxPriceRaw ? Number(maxPriceRaw) : null;

  let list = [...dogs];
  if (Number.isFinite(maxPrice) && maxPrice !== null) {
    list = list.filter((d) => d.price <= maxPrice);
  }

  const sort = $("#sortSelect").value;
  if (sort === "price_asc") list.sort((a, b) => a.price - b.price);
  if (sort === "price_desc") list.sort((a, b) => b.price - a.price);
  if (sort === "age_asc") list.sort((a, b) => a.ageMonths - b.ageMonths);
  if (sort === "age_desc") list.sort((a, b) => b.ageMonths - a.ageMonths);

  return list;
}

function renderGrid(dogs, imgById, cart) {
  const grid = $("#dogGrid");
  grid.textContent = "";

  const list = getFilteredAndSortedDogs(dogs);
  if (list.length === 0) {
    const empty = document.createElement("div");
    empty.className = "muted";
    empty.textContent = "No dogs match your filters. Try clearing the max price.";
    grid.appendChild(empty);
    return;
  }

  list.forEach((d) => {
    grid.appendChild(card(d, imgById.get(d.id), cart));
  });
}

async function hydrateRandomImages() {
  // We fetch enough for featured + all listings.
  const count = DOGS.length + 1;
  const urls = await fetchRandomDogUrls(count);

  const imgById = new Map();
  // deterministic "shuffle" assignment without needing randomness beyond the API:
  // we pick the first URL as featured; the rest go to dogs.
  const featured = urls[0] || "";
  DOGS.forEach((d, i) => {
    imgById.set(d.id, urls[i + 1] || "");
  });
  return { featuredUrl: featured, imgById };
}

function pickFeaturedDog() {
  // stable pick-of-the-day based on date (so it doesn't change every refresh unless user wants it)
  const today = new Date();
  const key = `${today.getUTCFullYear()}-${today.getUTCMonth() + 1}-${today.getUTCDate()}`;
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  return DOGS[hash % DOGS.length];
}

async function main() {
  $("#year").textContent = String(new Date().getFullYear());

  const cart = loadCart();
  setCartCount(cart);
  renderCart(cart);

  $("#openCartBtn").addEventListener("click", () => openCart());
  $("#closeCartBtn").addEventListener("click", () => closeCart());
  $("#modalBackdrop").addEventListener("click", () => closeCart());
  $("#cartDialog").addEventListener("cancel", (e) => {
    // ensure backdrop toggles when hitting Esc
    e.preventDefault();
    closeCart();
  });

  $("#checkoutBtn").addEventListener("click", () => {
    if (cart.length === 0) {
      window.alert("Your cart is empty.");
      return;
    }
    const total = money(getCartTotal(cart));
    window.alert(`Checkout (demo)\n\nTotal: ${total}\n\nNo payment processed.`);
  });

  $("#clearCartBtn").addEventListener("click", () => {
    cart.splice(0, cart.length);
    saveCart(cart);
    setCartCount(cart);
    renderCart(cart);
  });

  const rerender = async (forceRefreshImages) => {
    const featuredDog = pickFeaturedDog();
    let featuredUrl = "";
    let imgById = new Map();

    if (forceRefreshImages) {
      const hydrated = await hydrateRandomImages();
      featuredUrl = hydrated.featuredUrl;
      imgById = hydrated.imgById;
      // keep images for later cart items if user adds after refresh
      window.__DOGMART_IMG_BY_ID = imgById;
      window.__DOGMART_FEATURED_URL = featuredUrl;
    } else {
      imgById = window.__DOGMART_IMG_BY_ID || new Map();
      featuredUrl = window.__DOGMART_FEATURED_URL || "";
      if (!imgById || imgById.size === 0) {
        const hydrated = await hydrateRandomImages();
        featuredUrl = hydrated.featuredUrl;
        imgById = hydrated.imgById;
        window.__DOGMART_IMG_BY_ID = imgById;
        window.__DOGMART_FEATURED_URL = featuredUrl;
      }
    }

    renderFeatured(featuredDog, featuredUrl || imgById.get(featuredDog.id), cart);
    renderGrid(DOGS, imgById, cart);
  };

  $("#sortSelect").addEventListener("change", () => rerender(false));
  $("#maxPriceInput").addEventListener("input", () => rerender(false));
  $("#clearFiltersBtn").addEventListener("click", () => {
    $("#sortSelect").value = "recommended";
    $("#maxPriceInput").value = "";
    rerender(false);
  });

  $("#refreshPhotosBtn").addEventListener("click", () => rerender(true));

  // initial render
  await rerender(false);
}

main();
