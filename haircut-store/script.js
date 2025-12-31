// Clip & Co — demo haircut store site
// Uses random Unsplash images (runtime) for hero + gallery.

const $ = (sel) => document.querySelector(sel);

function unsplashRandomUrl({ w, h, query, sig }) {
  // Note: source.unsplash.com returns a random image for the query. "sig" nudges a different result.
  const q = encodeURIComponent(query);
  return `https://source.unsplash.com/${w}x${h}/?${q}&sig=${sig}`;
}

function setHeroImage() {
  const img = $("#heroImg");
  img.src = unsplashRandomUrl({ w: 1200, h: 900, query: "barbershop haircut", sig: Date.now() % 10000 });
}

function renderGallery() {
  const grid = $("#galleryGrid");
  grid.textContent = "";

  const items = [
    { cls: "g1", w: 1200, h: 675, query: "barber shop interior" },
    { cls: "g2", w: 900, h: 700, query: "haircut fade" },
    { cls: "g3", w: 700, h: 700, query: "barber tools clippers" },
    { cls: "g4", w: 900, h: 700, query: "hair stylist scissors" },
    { cls: "g5", w: 1200, h: 900, query: "beard trim barber" },
  ];

  const sigBase = Date.now() % 10000;
  items.forEach((it, idx) => {
    const wrap = document.createElement("div");
    wrap.className = `gitem ${it.cls}`;

    const img = document.createElement("img");
    img.loading = "lazy";
    img.alt = "Haircut / barbershop photo";
    img.width = it.w;
    img.height = it.h;
    img.src = unsplashRandomUrl({ w: it.w, h: it.h, query: it.query, sig: sigBase + idx });

    wrap.appendChild(img);
    grid.appendChild(wrap);
  });
}

function normalizePhone(phone) {
  return phone.replace(/[^\d+]/g, "");
}

function isLikelyPhone(phone) {
  // Minimal validation: at least 10 digits after stripping formatting.
  const digits = normalizePhone(phone).replace(/\D/g, "");
  return digits.length >= 10;
}

function setMinDateToday() {
  const el = $("#dateInput");
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  el.min = `${yyyy}-${mm}-${dd}`;
}

function attachBookingForm() {
  const form = $("#bookingForm");
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = $("#nameInput").value.trim();
    const phone = $("#phoneInput").value.trim();
    const service = $("#serviceSelect").value;
    const date = $("#dateInput").value;
    const time = $("#timeInput").value;
    const notes = $("#notesInput").value.trim();

    if (name.length < 2) {
      window.alert("Please enter your name.");
      $("#nameInput").focus();
      return;
    }
    if (!isLikelyPhone(phone)) {
      window.alert("Please enter a valid phone number (at least 10 digits).");
      $("#phoneInput").focus();
      return;
    }
    if (!date) {
      window.alert("Please pick a date.");
      $("#dateInput").focus();
      return;
    }
    if (!time) {
      window.alert("Please pick a time.");
      $("#timeInput").focus();
      return;
    }

    const msg =
      `Booking confirmed (demo)\n\n` +
      `Name: ${name}\n` +
      `Phone: ${phone}\n` +
      `Service: ${service}\n` +
      `When: ${date} at ${time}\n` +
      (notes ? `Notes: ${notes}\n\n` : `\n`) +
      `This demo does not send real confirmations.`;

    window.alert(msg);
    form.reset();
    setMinDateToday();
  });
}

function main() {
  $("#year").textContent = String(new Date().getFullYear());
  setMinDateToday();
  setHeroImage();
  renderGallery();
  attachBookingForm();

  $("#refreshGalleryBtn").addEventListener("click", () => {
    setHeroImage();
    renderGallery();
  });
}

main();

