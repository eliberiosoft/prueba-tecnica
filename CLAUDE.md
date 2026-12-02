# Reglas del proyecto

Prueba técnica "Catálogo de Productos UPC". Las instrucciones completas están en
`PruebaTecnica_Productos_UPC.pdf`.

## Proyecto

- npm workspaces en la raíz: `apps/api` (NestJS, puerto 3000) y `apps/web` (Next.js, puerto 3001).
- Infraestructura en `services/` (`docker-compose.yml` y `nginx/`); scripts en `scripts/`.
- Base de datos: el PostgreSQL de `services/docker-compose.yml` (contenedor `prueba-upc-db`).
- Todo en español: mensajes, comentarios y documentación.

## Código limpio (nivel senior)

- API por módulos de dominio: controller (solo HTTP), service (reglas de negocio), repositorio
  TypeORM, y DTOs de entrada y salida con mappers. Nunca devolver entidades.
- Responsabilidad única, inyección de dependencias, funciones cortas, nombres que expliquen la
  intención, sin números ni textos mágicos.
- TypeScript `strict`, sin `any`; configuración validada al arrancar; errores con excepciones de
  Nest y un filtro global.
- Web: componentes pequeños, acceso a datos solo en `lib/` y en las rutas `/bff`, sin lógica de
  negocio en la UI.
- ESLint y Prettier sin errores antes de cada commit. Nada de código comentado ni TODO.
- Solo lo que pide el PDF: sin abstracciones "por si acaso".

## Calidad con skills

- Al cerrar cada fase de API: `/simplify` sobre lo cambiado.
- Al cerrar el Front: `/impeccable polish apps/web` en modo Operate (app interna), máximo 15
  minutos, sin rediseñar.
- Antes de entregar: `/code-review` y `/security-review`.

## Trabajo

- Guardar cada prompt del usuario literal en `ia/prompts/NN-tema.md`, con un resumen de lo hecho.
- Copiar spec, plan y tareas a `ia/planes/` cuando cambien.
- En `ia/README.md` no inventar qué aceptó, modificó o descartó el usuario: preguntarle.
- No agregar nada fuera del PDF sin preguntar.

## Commits

- Un commit por cada documento de planificación y por cada tarea de `tasks.md`, con el formato
  `tipo(alcance): qué hace (HU-XX)`.
- Antes de cada commit: compila, pasan lint y las pruebas. La prueba va con su código.
- No mezclar `apps/api`, `apps/web` y `services/` en un commit.
- Nunca subir `.env`. No usar squash ni amend.
- Push al terminar cada fase; luego detenerse y esperar la revisión del usuario.
