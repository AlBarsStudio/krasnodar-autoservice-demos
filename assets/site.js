const config = window.SITE_DATA || {};
const workshopName = typeof config.name === "string" && config.name.trim() || "Автосервис";

if (config.expiresAt && new Date() >= new Date(`${config.expiresAt}T00:00:00+03:00`)) {
  document.body.innerHTML = '<main class="expired"><h1>Срок показа демо истёк</h1><p>Демонстрационная страница больше не доступна. Для удаления опубликованных файлов требуется снять сборку с хостинга.</p></main>';
} else {

document.querySelectorAll('[data-field="name"]').forEach(node => { node.textContent = workshopName; });
document.querySelector('[data-field="heroTitle"]').textContent = config.heroTitle || "Ремонт и обслуживание автомобилей";
if (config.expiresAt && config.expiryLabel) {
  document.querySelector('[data-field="expiry"]').textContent = config.expiryLabel;
  document.getElementById("demo-expiry").hidden = false;
}
document.title = `${workshopName} — услуги и контакты`;
const description = (typeof config.description === "string" && config.description.trim()) || `Услуги, режим работы и контакты. Демо сайта «${workshopName}».`;
document.querySelector('meta[name="description"]').content = description;
document.querySelector('meta[property="og:title"]').content = `${workshopName} — демо сайта автосервиса`;
document.querySelector('meta[property="og:description"]').content = description;
document.getElementById("address").textContent = config.address || "Уточняется";
document.getElementById("hours").textContent = config.hours || "Уточняется";
const phoneNumber = typeof config.phone === "string" ? config.phone.replace(/[^\d+]/g, "") : "";
const phoneHref = /^\+?\d{7,15}$/.test(phoneNumber) ? `tel:${phoneNumber}` : "";
if (phoneHref) {
  const phone = document.getElementById("phone");
  phone.textContent = config.phone;
  phone.href = phoneHref;
  document.getElementById("phone-row").hidden = false;
}
if (typeof config.address === "string" && config.address.trim()) {
  const address = config.address.trim();
  const city = typeof config.city === "string" ? config.city.trim() : "";
  const addressParts = address.toLocaleLowerCase("ru").split(/[,;]+/).map(part => part.trim());
  const query = city && !addressParts.includes(city.toLocaleLowerCase("ru"))
    ? `${city}, ${address}` : address;
  const search = new URLSearchParams({ text: query });
  const map = document.getElementById("map-link");
  map.href = `https://yandex.ru/maps/?${search}`;
  map.hidden = false;
  const widget = new URLSearchParams({ mode: "search", text: query, z: "16" });
  if (Number.isFinite(config.longitude) && Math.abs(config.longitude) <= 180
    && Number.isFinite(config.latitude) && Math.abs(config.latitude) <= 90) {
    const point = `${config.longitude},${config.latitude}`;
    widget.delete("mode");
    widget.delete("text");
    widget.set("ll", point);
    widget.set("pt", `${point},pm2rdm`);
    widget.set("z", "18");
    map.href = `https://yandex.ru/maps/?${widget}`;
  }
  document.getElementById("map-address").textContent = address;
  document.getElementById("map-frame").src = `https://yandex.ru/map-widget/v1/?${widget}`;
  document.getElementById("map-area").hidden = false;
}
const priceFormat = new Intl.NumberFormat("ru-RU");
const services = Array.isArray(config.services)
  ? config.services.filter(service => typeof service?.name === "string" && service.name.trim()) : [];
if (services.length) {
  const list = document.getElementById("services-list");
  services.forEach(service => {
    const row = document.createElement("div");
    row.className = "service-item";
    const title = document.createElement("span");
    title.textContent = service.name;
    const price = document.createElement("span");
    const confirmedPrice = typeof service.price === "string" ? service.price.trim() : "";
    const hasExample = !confirmedPrice && Number.isFinite(service.examplePrice) && service.examplePrice > 0;
    price.textContent = confirmedPrice || (hasExample ? `от ${priceFormat.format(service.examplePrice)} ₽` : "По запросу");
    if (hasExample) {
      document.getElementById("price-note").hidden = false;
      const label = document.createElement("small");
      label.textContent = "Пример цены";
      price.append(label);
    }
    const button = document.createElement("button");
    button.type = "button";
    button.className = "service-action";
    button.dataset.openBooking = "";
    button.dataset.service = service.name;
    button.textContent = "Уточнить стоимость";
    button.setAttribute("aria-label", `Уточнить стоимость: ${service.name}`);
    row.append(title, price, button);
    list.append(row);
  });
  list.hidden = false;
  document.getElementById("services-empty").hidden = true;
}
const reviews = Array.isArray(config.exampleReviews)
  ? config.exampleReviews.filter(review => typeof review === "string" && review.trim()) : [];
if (reviews.length) {
  const list = document.getElementById("review-list");
  for (const review of reviews) {
    const quote = document.createElement("blockquote");
    const text = document.createElement("p");
    text.textContent = review;
    quote.append(text);
    list.append(quote);
  }
  document.getElementById("reviews-title").textContent = "Примеры отзывов";
  document.getElementById("reviews-note").hidden = false;
  document.getElementById("reviews").hidden = false;
}
const options = document.getElementById("contact-options");
function addOption(label, href) {
  const link = document.createElement("a");
  link.textContent = label;
  link.href = href;
  if (href.startsWith("https://")) { link.target = "_blank"; link.rel = "noopener noreferrer"; }
  options.append(link);
  return link;
}
if (phoneHref) addOption(`Позвонить: ${config.phone}`, phoneHref);
function parseUrl(value) {
  try {
    return new URL(value);
  } catch {
    return null;
  }
}
const configuredMessenger = typeof config.messengerUrl === "string"
  ? parseUrl(config.messengerUrl) : null;
const messenger = configuredMessenger?.protocol === "https:" && !configuredMessenger.username && !configuredMessenger.password
  ? addOption("Написать сообщение", configuredMessenger.href) : null;
if (messenger) {
  const link = document.getElementById("messenger-link");
  link.href = messenger.href;
  if (new URL(messenger.href).hostname === "wa.me") {
    link.textContent = "Написать в WhatsApp";
    messenger.textContent = link.textContent;
  }
  document.getElementById("messenger-row").hidden = false;
  document.querySelector(".privacy-note").hidden = false;
}
if (!options.children.length) {
  const note = document.createElement("p");
  note.textContent = "Контактные данные добавим после подтверждения мастерской.";
  options.append(note);
}
const themeToggle = document.querySelector(".theme-toggle");
const root = document.documentElement;
themeToggle.setAttribute("aria-pressed", String(root.dataset.theme === "dark"));
themeToggle.addEventListener("click", () => {
  const dark = root.dataset.theme !== "dark";
  root.dataset.theme = dark ? "dark" : "light";
  themeToggle.setAttribute("aria-pressed", String(dark));
  try { localStorage.setItem("workshop-theme", root.dataset.theme); } catch {}
});

const dialog = document.getElementById("booking");
const bookingService = document.getElementById("booking-service");
document.querySelectorAll("[data-open-booking]").forEach(button => button.addEventListener("click", () => {
  const service = button.dataset.service;
  bookingService.hidden = !service;
  bookingService.textContent = service || "";
  if (messenger) {
    const url = new URL(configuredMessenger.href);
    if (url.hostname === "wa.me" && service) {
      url.searchParams.set("text", `Здравствуйте! Подскажите, пожалуйста, стоимость услуги «${service}» и когда можно подъехать?`);
    }
    messenger.href = url.href;
  }
  dialog.showModal();
}));
document.querySelector("[data-close-booking]").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });

if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.animate(
        [{ opacity: 0.6, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }],
        { duration: 520, easing: "cubic-bezier(.22, 1, .36, 1)" }
      );
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.15 });
  document.querySelectorAll(".section-intro, .service-item, .review-grid blockquote, .process-heading, .steps li, .faq-list details, .contact-details, .map-area").forEach(node => observer.observe(node));
}
}
