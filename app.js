// Reglas y pantalla juntas: en el encuentro 5 se separan.
const DAILY_CUPS = 50;
const CUPS_PER_PERSON = 2;
const TASTING_SEATS = 8;
const TASTING_PRICE = 45000;

const formatPrice = (price) => `$${price.toLocaleString("es-CO")}`;
const cupWord = (n) => (n === 1 ? "taza" : "tazas");
const seatWord = (n) => (n === 1 ? "cupo" : "cupos");

// Suma lo que ya tiene una persona (o todos, si no se pasa el nombre).
const sumFor = (list, key, name) =>
  list
    .filter((item) => name === undefined || item.name.toLowerCase() === name.toLowerCase())
    .reduce((total, item) => total + item[key], 0);

// Devuelve el texto del problema, o null si la reserva es válida.
const checkReservation = (reservations, name, cups) => {
  if (name === "") return "escribe tu nombre para anotar la reserva.";
  if (!Number.isInteger(cups) || cups < 1 || cups > CUPS_PER_PERSON) {
    return `puedes reservar 1 o ${CUPS_PER_PERSON} tazas.`;
  }
  const already = sumFor(reservations, "cups", name);
  if (already + cups > CUPS_PER_PERSON) {
    return `${name} ya tiene ${already} ${cupWord(already)} reservadas hoy y el máximo es ${CUPS_PER_PERSON} por persona.`;
  }
  const left = DAILY_CUPS - sumFor(reservations, "cups");
  if (cups > left) return `hoy solo ${left === 1 ? "queda" : "quedan"} ${left} ${cupWord(left)} con reserva.`;
  return null;
};

// Lo mismo para los cupos de la cata del sábado.
const checkTasting = (taken, name, seats) => {
  if (name === "") return "escribe tu nombre para apartar el cupo.";
  if (!Number.isInteger(seats) || seats < 1 || seats > CUPS_PER_PERSON) {
    return `puedes apartar 1 o ${CUPS_PER_PERSON} cupos.`;
  }
  const already = sumFor(taken, "seats", name);
  if (already + seats > CUPS_PER_PERSON) {
    return `${name} ya tiene ${already} ${seatWord(already)} y el máximo es ${CUPS_PER_PERSON} por nombre.`;
  }
  const left = TASTING_SEATS - sumFor(taken, "seats");
  if (seats > left) return left === 0 ? "ya no quedan cupos." : `solo quedan ${left} cupos.`;
  return null;
};

// Carta y reservas del día
const products = [
  { name: "V60", description: "Filtrado a mano, taza limpia y aromática.", price: 9000, reservable: true },
  { name: "Kyoto drip", description: "Goteo en frío durante horas.", price: 12000, reservable: true },
  { name: "Siphon", description: "Preparado al vacío frente a ti.", price: 14000, reservable: true },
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
  const problem = checkTasting(tasting, name, seats);
  if (problem) {
    show(tastingMessage, "error", problem);
    tastingName.focus();
    return;
  }
  tasting.push({ name, seats });
  renderTasting();
  show(tastingMessage, "ok", `${seats} ${seatWord(seats)} para ${name}. Total: ${formatPrice(seats * TASTING_PRICE)}. Es un ensayo: quedó en esta página.`);
  tastingName.focus();
});

renderTasting();
