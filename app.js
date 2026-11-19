// Carta del café, hecha con datos (encuentro 3)
const products = [
  { name: "V60", description: "Filtrado a mano, taza limpia y aromática.", price: 9000, reservable: true },
  { name: "Kyoto drip", description: "Goteo en frío durante horas.", price: 12000, reservable: true },
  { name: "Siphon", description: "Preparado al vacío frente a ti.", price: 14000, reservable: true },
  { name: "Prensa francesa", description: "Sin reserva y sin límite, hasta que cerremos.", price: 5000, reservable: false },
];

const productList = document.querySelector("#product-list");

const formatPrice = (price) => `$${price.toLocaleString("es-CO")} la taza`;

const createCard = ({ name, description, price }) => {
  const card = document.createElement("article");
  card.className = "product";

  const title = document.createElement("h3");
  title.textContent = name;

  const text = document.createElement("p");
  text.textContent = description;

  const value = document.createElement("p");
  value.className = "price";
  value.textContent = formatPrice(price);

  card.append(title, text, value);
  return card;
};

// Pinta la lista que le pasen; si está vacía, avisa en vez de dejar un hueco.
const renderProducts = (list) => {
  productList.replaceChildren();
  if (list.length === 0) {
    const notice = document.createElement("p");
    notice.className = "empty";
    notice.textContent = "No hay preparaciones para mostrar.";
    productList.append(notice);
    return;
  }
  list.forEach((product) => productList.append(createCard(product)));
};

renderProducts(products);
