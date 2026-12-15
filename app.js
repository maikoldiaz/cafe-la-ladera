// La carta llega de nuestra API (solo esta ruta: GET /preparations). Las reservas siguen siendo un ensayo en la página.
const API_URL = "https://cafe-la-ladera-api.vercel.app";
let products = [];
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

// Un aviso en el lugar de la carta (cargando, error); con botón si se puede reintentar.
const showNotice = (type, text, withRetry) => {
  const notice = document.createElement("p");
  notice.className = type;
  notice.textContent = text;
  if (withRetry) {
    const retry = document.createElement("button");
    retry.type = "button";
    retry.className = "retry";
    retry.textContent = "Reintentar";
    notice.append(" ", retry);
  }
  productList.replaceChildren(notice);
};

// Mientras no haya carta, no se filtra ni se reserva.
const setReady = (ready) => {
  filters.querySelectorAll("button").forEach((b) => (b.disabled = !ready));
  form.querySelectorAll("input, select, button").forEach((field) => (field.disabled = !ready));
};

// El selector de la reserva se llena con lo que la API dice que se puede reservar.
const fillMethods = (list) => {
  methodField.replaceChildren();
  list.filter((p) => p.reservable).forEach(({ name }) => {
    const option = document.createElement("option");
    option.textContent = name;
    methodField.append(option);
  });
};

const loadMenu = async () => {
  setReady(false);
  showNotice("loading", "Cargando la carta…", false);
  try {
    const response = await fetch(`${API_URL}/preparations`);
    if (!response.ok) throw new Error(`La API respondió ${response.status}`);
    const data = await response.json();
    if (!Array.isArray(data)) throw new Error("La API no devolvió una lista");
    // Nos quedamos solo con lo que pinta la tarjeta.
    products = data.map(({ name, description, price, reservable }) => ({ name, description, price, reservable }));
    filters.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === "all")));
    renderProducts(products);
    fillMethods(products);
    setReady(true);
  } catch (error) {
    console.warn(`No se pudo cargar la carta: ${error.message}`);
    showNotice("error", "No pudimos traer la carta. Revisa tu conexión e inténtalo de nuevo.", true);
  }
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
  if (event.target.closest("button.retry")) {
    loadMenu();
    return;
  }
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

loadMenu();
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
