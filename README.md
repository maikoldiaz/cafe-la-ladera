# Café La Ladera

La página del café: carta, reservas, cata del sábado, horario y las visitas de quienes ya pasaron. Es HTML, CSS y JavaScript sin instalar nada.

## Cómo abrirlo
- La carta llega de nuestra API (`https://cafe-la-ladera-api.vercel.app/preparations`), y la API solo responde a la página del café: en local, a `localhost:5500`; publicada, a cualquier `*.vercel.app`.
- En local, desde esta carpeta: `python -m http.server 5500` y abre `http://localhost:5500`. Con doble clic (`file://`) la carta muestra el aviso de error.
- Publicada en Vercel: **Add New → Project**, importa este repositorio, sin framework ni comando de build, y **Deploy**.

## Lo que ya sabemos hacer

| Encuentro | Qué se aplicó | Dónde está en el código |
|---|---|---|
| 1 · Tareas de una página | HTML semántico: una tarea clara por zona (carta, reserva, cata, horario) | `index.html`: `header`, `nav`, `main`, `section`, `footer` |
| 2 · Una página en dos anchos | Cajas con `box-sizing`, Flexbox en la navegación, Grid en la portada y en cada fila de la carta, una media query | `styles.css`: `.wrap`, `nav ul`, `.hero-grid`, `.product`, `@media (min-width: 48rem)` |
| 3 · Datos que se vuelven página | La carta sale de un arreglo; función que crea tarjetas con `textContent`; aviso si la lista está vacía | `app.js`: `products`, `createCard`, `renderProducts` |
| 4 · La página responde | Filtros con botones, formulario de reserva con sus reglas (2 tazas por persona, 50 al día, la prensa no se reserva), cata del sábado (8 cupos, $45.000) | `index.html`: `#filters`, `#booking-form`, `#tasting-form`; `app.js`: eventos y `show` |
| 5 · Depurar con evidencia | Reglas en funciones pequeñas y con nombres claros, separadas de la pantalla; la consola queda limpia | `logic.js`: `checkReservation`, `checkTasting`, `sumFor` |
| 6 · Validar y revisar | `label` con `for`, `alt`, foco visible, contraste, mensajes con texto; lista de revisión | `index.html`, `styles.css` (`:focus-visible`), `REVISION.md` |
| 7 · Historia con Git | Un commit por cambio y por encuentro, `develop` y `main`, la etiqueta `v1.1`, `config.js` fuera del seguimiento | `git log --oneline --graph --all`, `.gitignore`, `config.example.js` |
| 8 · Colaborar con pull requests | Tu visita en `visitas/<usuario>.json` llega por fork y pull request; la página pinta una tarjeta por archivo y omite los JSON inválidos | `visitas/`, `visits.js`, `logic.js`: `parseVisit` |
| 9 · Leer una API | La carta sale de `GET /preparations` con `fetch`; avisos de «Cargando…» y de error con «Reintentar»; el selector de la reserva se llena con lo que se puede reservar | `app.js`: `API_URL`, `loadMenu`, `showNotice`, `fillMethods` |

## Las visitas
Mira `visitas/README.md` para dejar la tuya. La página las lee con la API pública de GitHub; un archivo con JSON inválido se omite y la consola (F12) dice cuál fue.

## Probar las reglas
Con la página abierta, en la consola: `checkReservation([], "Laura", 3)` devuelve el texto del problema; con 1 taza devuelve `null`.
