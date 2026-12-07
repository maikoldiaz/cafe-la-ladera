// Reglas del café: funciones pequeñas que no tocan la página.
// Se pueden probar en la consola, por ejemplo: checkReservation([], "Laura", 3)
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

// Visitas: cada una es un archivo visitas/<usuario>.json. Devuelve la visita o null si el texto no sirve.
const parseVisit = (text) => {
  try {
    const data = JSON.parse(text);
    const isText = (value) => typeof value === "string" && value.trim() !== "";
    if (!isText(data.alias) || !isText(data.preparation) || !isText(data.neighborhood)) return null;
    return {
      alias: data.alias.trim(),
      preparation: data.preparation.trim(),
      neighborhood: data.neighborhood.trim(),
      hour: isText(data.hour) ? data.hour.trim() : "",   // la hora es opcional
    };
  } catch (error) {
    return null;   // el texto no es JSON
  }
};

const isJsonFile = (item) => item.type === "file" && item.name.endsWith(".json");
