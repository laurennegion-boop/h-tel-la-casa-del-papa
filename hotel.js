// ====== À MODIFIER ======
// Numéro WhatsApp au format international, sans + ni espaces (ex : 22997000000)
const WHATSAPP = "22995943300";
// ========================

const form = document.getElementById("booking-form");
const nameInput = document.getElementById("name");
const phoneInput = document.getElementById("phone");
const arrival = document.getElementById("arrival");
const departure = document.getElementById("departure");
const room = document.getElementById("room");
const guests = document.getElementById("guests");
const result = document.getElementById("booking-result");
const header = document.querySelector(".site-header");
const menu = document.getElementById("menu");
const toggle = document.querySelector(".menu-toggle");

const DAY = 864e5;
const fcfa = (n) => new Intl.NumberFormat("fr-FR").format(n) + " FCFA";
const toISO = (d) => d.toISOString().split("T")[0];
const fmtDate = (v) => new Date(v).toLocaleDateString("fr-FR", { timeZone: "UTC" });

// ---------- Liens WhatsApp (bouton flottant + section contact) ----------
document.querySelectorAll("[data-whatsapp]").forEach((a) => {
    a.href = `https://wa.me/${WHATSAPP}`;
});

// ---------- Dates : pas de passé, départ après l'arrivée ----------
const today = new Date();
arrival.min = toISO(today);
departure.min = toISO(new Date(today.getTime() + DAY));

arrival.addEventListener("change", () => {
    if (!arrival.value) return;
    departure.min = toISO(new Date(new Date(arrival.value).getTime() + DAY));
    if (departure.value && departure.value <= arrival.value) departure.value = "";
});

function showResult(message, type) {
    result.textContent = message;
    result.className = "result " + type;
}

// ---------- Réservation par WhatsApp ----------
form.addEventListener("submit", (e) => {
    e.preventDefault();
    const fields = [nameInput, phoneInput, arrival, departure, guests];
    fields.forEach((f) => f.classList.remove("invalid"));

    const missing = fields.filter((f) => !f.value.trim());
    const phoneDigits = phoneInput.value.replace(/\D/g, "");
    if (phoneInput.value.trim() && phoneDigits.length < 8) missing.push(phoneInput);

    if (missing.length) {
        missing.forEach((f) => f.classList.add("invalid"));
        missing[0].focus();
        return showResult("Vérifiez les champs en rouge (nom, téléphone, dates, personnes).", "error");
    }

    const nights = Math.round((new Date(departure.value) - new Date(arrival.value)) / DAY);
    if (nights < 1) {
        departure.classList.add("invalid");
        return showResult("La date de départ doit être après la date d'arrivée.", "error");
    }

    const total = nights * Number(room.value);
    const label = room.options[room.selectedIndex].text.split(" – ")[0];
    const plural = (n, word) => `${n} ${word}${n > 1 ? "s" : ""}`;

    const message = [
        "Bonjour, je souhaite réserver :",
        `- Chambre : ${label}`,
        `- Arrivée : ${fmtDate(arrival.value)}`,
        `- Départ : ${fmtDate(departure.value)}`,
        `- Durée : ${plural(nights, "nuit")}, ${plural(Number(guests.value), "personne")}`,
        `- Total estimé : ${fcfa(total)}`,
        `- Nom : ${nameInput.value.trim()}`,
        `- Téléphone : ${phoneInput.value.trim()}`,
    ].join("\n");

    if (WHATSAPP.includes("X")) {
        return showResult(`Total estimé : ${fcfa(total)}. (Numéro WhatsApp à configurer dans hotel.js)`, "error");
    }

    showResult(`${label} : ${plural(nights, "nuit")} = ${fcfa(total)}. Ouverture de WhatsApp…`, "ok");
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`, "_blank", "noopener");
});

// ---------- Bouton "Choisir cette chambre" ----------
const cards = document.querySelectorAll(".room-card");
cards.forEach((card) => {
    card.querySelector("button").addEventListener("click", () => {
        room.value = card.dataset.value;
        cards.forEach((c) => c.classList.remove("selected"));
        card.classList.add("selected");
        document.getElementById("reservation").scrollIntoView({ behavior: "smooth" });
        arrival.focus({ preventScroll: true });
    });
});

// ---------- Menu téléphone ----------
function setMenu(open) {
    menu.classList.toggle("open", open);
    header.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "✕" : "☰";
}
toggle.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));

// ---------- En-tête qui change de fond au défilement ----------
const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 40);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// ---------- Photos manquantes : on les masque proprement ----------
document.querySelectorAll("img").forEach((img) => {
    const hide = () => img.classList.add("no-photo");
    img.addEventListener("error", hide);
    if (img.complete && img.naturalWidth === 0) hide();
});

document.getElementById("year").textContent = new Date().getFullYear();