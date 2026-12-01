# Revisión del café

Lista de revisión antes de publicar (encuentro 6). Marcado = comprobado.

## Validez y accesibilidad
- [ ] Validador de HTML (validator.w3.org/nu): sin errores.
- [ ] Validador de CSS (jigsaw.w3.org/css-validator): sin errores.
- [ ] Lighthouse, solo Accessibility: sin hallazgos que atender.
- [x] Cada campo tiene su `label` con `for`.
- [x] La foto tiene `alt` que dice qué se ve.
- [x] El foco se ve al pulsar `Tab` (`:focus-visible`).
- [x] Los mensajes llevan texto («No se anotó: …», «Listo: …»), no solo color; la zona de mensajes es `role="status"`.
- [x] El subtítulo y las notas pasaron a colores con más de 4.5:1 de contraste.

## Casos de regresión (se corren con F5 antes de cada fila)
| Caso | Qué haces | Debe pasar |
|---|---|---|
| 1 taza | Laura, V60, 1 | Se anota |
| 3 tazas | Laura, V60, 3 | No se anota: «puedes reservar 1 o 2 tazas» |
| Sin nombre | Nombre vacío, V60, 1 | No se anota |
| Quien ya tiene 2 | Ana, Kyoto drip, 1 | No se anota |
| Una por una | Laura, V60, 1; otra vez 1; otra vez 1 | La tercera no se anota |
| Prensa francesa | Filtro «Sin reserva» | Solo la prensa francesa, sin botón |
| Filtro sin resultados | (lista vacía) | Aviso «No hay preparaciones…», no un hueco |
| Cata llena | Laura 2, Beto 2, Caro 2, Dani 1 | La última no se anota: «solo quedan 1 cupos» |

## Lo que sigue sin comprobar
Los dos validadores y Lighthouse se corren en el navegador, con la página publicada.
