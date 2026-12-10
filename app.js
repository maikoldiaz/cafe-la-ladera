// Carta y reservas del día
const products = [
  { name: "V60", description: "Filtrado a mano con grano de Urrao, taza limpia y floral.", price: 9000, reservable: true },
  { name: "Kyoto drip", description: "Goteo en frío durante horas.", price: 12000, reservable: true },
  { name: "Siphon", description: "Preparado al vacío frente a ti.", price: 14000, reservable: true },
  { name: "Cold brew", description: "Café frio, reposado 18 horas", price: 11000, reservable: true },
  { name: "Prensa francesa", description: "Sin reserva y sin límite, hasta que cerremos.", price: 5000, reservable: false },
];
const reservations = [{ name: "Ana", method: "Kyoto drip", cups: 2 }];
const tasting = [{ name: "Ana", seats: 2 }];

// ===== Dónde se muestran =====
const productList = document.querySelector("#product-list");
const filters = document.querySelector("#filters");
const form = document.querySelector("#booking-form");
const nameField = document.querySelector("#name");
const methodField = document.querySelector("#method");
const cupsField = document.querySelector("#cups");
const message = document.querySelector("#message");
const left = document.querySelector("#left");
const bookingList = document.querySelector("#booking-list");

// ===== Cómo se ve la carta =====
const createCard = ({ name, description, price, reservable }) => {
  console.log("card", name);
  const card = document.createElement("article");
  card.className = "product";

  const title = document.createElement("h3");
  title.textContent = name;

  const text = document.createElement("p");
  text.textContent = description;

  const value = document.createElement("p");
  value.className = "price";
  value.textContent = `${formatPrice(price)} la taza`;

  card.append(title, text, value);

  if (reservable) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "reserve";
    button.dataset.name = name;
    button.textContent = `Reservar ${name}`;
    card.append(button);
  } else {
    const walkIn = document.createElement("p");
    walkIn.textContent = "Pídela en la barra, sin reserva.";
    card.append(walkIn);
  }
  return card;
};

// Pinta la lista que le pasen; si está vacía, avisa en vez de dejar un hueco.
const renderProducts = (list) => {
  productList.replaceChildren();
  if (list.length === 0) {
    const notice = document.createElement("p");
    notice.className = "empty";
    notice.textContent = "No hay preparaciones con ese filtro. Pulsa «Todas» para ver la carta completa.";
    productList.append(notice);
    return;
  }
  list.forEach((product) => productList.append(createCard(product)));
};

const renderBookings = () => {
  bookingList.replaceChildren();
  reservations.forEach(({ name, method, cups }) => {
    const item = document.createElement("li");
    item.textContent = `${name} · ${cups} ${cupWord(cups)} de ${method}`;
    bookingList.append(item);
  });
  left.textContent = `Quedan ${DAILY_CUPS - sumFor(reservations, "cups")} de ${DAILY_CUPS} tazas con reserva para hoy.`;
};

// Mensaje con palabras y no solo con color: qué pasó y qué hacer.
const show = (box, type, text) => {
  const start = { error: "No se anotó: ", ok: "Listo: ", info: "" };
  box.className = type;
  box.textContent = start[type] + text;
};

// ===== Eventos: se conectan una sola vez =====

// Filtros: un solo listener en el contenedor (delegación).
filters.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-filter]");
  if (!button) return;
  filters.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
  const filter = button.dataset.filter;
  if (filter === "reservable") renderProducts(products.filter((p) => p.reservable));
  else if (filter === "walk-in") renderProducts(products.filter((p) => !p.reservable));
  else renderProducts(products);
});

// Botones «Reservar» de las tarjetas: también por delegación, porque las tarjetas se vuelven a crear.
productList.addEventListener("click", (event) => {
  const button = event.target.closest("button.reserve");
  if (!button) return;
  methodField.value = button.dataset.name;
  show(message, "info", `Elegiste ${button.dataset.name}. Escribe tu nombre y cuántas tazas quieres.`);
  nameField.focus();
});

// Formulario de reserva: validar antes de cambiar el estado.
form.addEventListener("submit", (event) => {
  event.preventDefault();   // sin esto, el navegador recarga la página y se pierde lo anotado
  const name = nameField.value.trim();
  const cups = Number(cupsField.value);
  [nameField, cupsField].forEach((field) => field.removeAttribute("aria-invalid"));

  const problem = checkReservation(reservations, name, cups);
  if (problem) {
    show(message, "error", problem);
    const field = name === "" ? nameField : cupsField;
    field.setAttribute("aria-invalid", "true");
    field.focus();
    return;
  }
  reservations.push({ name, method: methodField.value, cups });
  renderBookings();
  show(message, "ok", `${cups} ${cupWord(cups)} de ${methodField.value} a nombre de ${name}. Es un ensayo: quedó en esta página.`);
  nameField.focus();
});

renderProducts(products);
renderBookings();

// ===== La cata del sábado =====
const tastingForm = document.querySelector("#tasting-form");
const tastingName = document.querySelector("#tasting-name");
const seatsField = document.querySelector("#seats");
const tastingMessage = document.querySelector("#tasting-message");
const seatsLeft = document.querySelector("#seats-left");
const tastingList = document.querySelector("#tasting-list");

const renderTasting = () => {
  tastingList.replaceChildren();
  tasting.forEach(({ name, seats }) => {
    const item = document.createElement("li");
    item.textContent = `${name} · ${seats} ${seatWord(seats)}`;
    tastingList.append(item);
  });
  seatsLeft.textContent = `Quedan ${TASTING_SEATS - sumFor(tasting, "seats")} de ${TASTING_SEATS} cupos para el sábado.`;
};

tastingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = tastingName.value.trim();
  const seats = Number(seatsField.value);
  [tastingName, seatsField].forEach((field) => {
    field.removeAttribute("aria-invalid");
    field.removeAttribute("aria-describedby");
  });

  const problem = checkTasting(tasting, name, seats);
  if (problem) {
    show(tastingMessage, "error", problem);
    const field = name === "" ? tastingName : seatsField;   // el campo que hay que corregir
    field.setAttribute("aria-invalid", "true");
    field.setAttribute("aria-describedby", "tasting-message");
    field.focus();
    return;
  }
  tasting.push({ name, seats });
  renderTasting();
  show(tastingMessage, "ok", `${seats} ${seatWord(seats)} para ${name}. Total: ${formatPrice(seats * TASTING_PRICE)}. Es un ensayo: quedó en esta página.`);
  tastingName.focus();
});

renderTasting();
