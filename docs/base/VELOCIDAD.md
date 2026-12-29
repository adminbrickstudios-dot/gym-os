# Velocidad (Etapa 23 · 1)

Medido en Actions con `scripts/e2e/velocidad-menu.mjs`: gimnasio demo, 150 ms de red, mediana de 2 o 3 clics, desde que se toca el menú hasta la pantalla
completa. La prueba está en la cadena de `npm run e2e`: si un clic pasa los 200 ms o abrir Inicio pasa los 40 pedidos, falla.

Antes: run 52583651938 (código de `main`). Después: run 52583675497.

| Rol · sección | Antes | Después |
|---|---:|---:|
| Dueña · abrir Inicio (pedidos) | 67 | 32 |
| Dueña · Entrada | 329 ms | 17 ms |
| Dueña · Para hacer hoy | 685 ms | 34 ms |
| Dueña · Clases | 319 ms | 19 ms |
| Dueña · Socios | 659 ms | 25 ms |
| Dueña · Interesados | 485 ms | 21 ms |
| Dueña · Rutinas | 647 ms | 22 ms |
| Dueña · Mensajes | 312 ms | 15 ms |
| Dueña · Caja | 636 ms | 17 ms |
| Dueña · Planes | 311 ms | 13 ms |
| Dueña · Resultado | 643 ms | 12 ms |
| Dueña · Cantina | 324 ms | 17 ms |
| Encargado · abrir Inicio (pedidos) | 67 | 32 |
| Encargado · secciones | 313–688 ms | 11–33 ms |
| Recepción · abrir Inicio (pedidos) | 55 | 25 |
| Recepción · secciones | 313–679 ms | 10–28 ms |
| Profe · secciones | 313 ms a 15 s | 11–15 ms |
| Socio · secciones de la app | 14–30 ms (la primera vuelta, ~313 ms) | 17–30 ms |

"15 s" es el tope de la medición: la pantalla no terminó de cambiar en ese tiempo.

Qué se cambió:
- Ningún link interno pasa por un 307: la dirección final sale de `direccionFinal()` (`src/lib/panel/organizacion.ts`).
- Los links no precargan por estar a la vista; el menú precarga sus secciones de a una con la pantalla quieta, y la que se toca en el acto.
- Guardar refresca el panel y la página del gimnasio, no el sitio entero, y vuelve a precargar.

Sin medir todavía: los botones (< 100 ms) y 20 gimnasios de 300 socios a la vez (p95 < 150 ms).
