# Uso de inteligencia artificial

## Herramientas

| Herramienta | Uso |
|---|---|
| Claude Code | Planificación, generación y revisión de código |
| Spec Kit (`specify`) | Constitución, especificación, plan, tareas e implementación |
| Skills de Claude Code | `/simplify` y `/code-review` (calidad), `/security-review` (seguridad), `/impeccable` (interfaz) |

## Cómo la usé

1. Reglas de trabajo y de código limpio en `CLAUDE.md` (`prompts/01-reglas.md`).
2. Spec Kit para la constitución, la especificación, el plan y las tareas (`planes/`).
3. Implementación por fases, con un commit por tarea y mi revisión al cerrar cada fase.

## Qué acepté, modifiqué y descarté

| Fase | Propuesta de la IA | Decisión | Por qué |
|---|---|---|---|
| Especificación | Repetir la carga: volver a crear lo que "falta" (opción B) o procesar cada fila una sola vez (opción A) | Elegí la opción A y la modifiqué: la fila se identifica por una huella de su contenido crudo, no por el Id del CSV ni por el número de línea | La carga es una siembra: respeta las eliminaciones y ediciones del admin. El Id 50 se repite y la línea cambia si el archivo crece; con la huella, solo se procesan las filas nuevas. Para volver al estado original está `./scripts/stack.sh reset` |
| Especificación | Id 50 repetido: cargar ambas filas con aviso | Acepté | Son productos distintos con el mismo Id de origen |
| Especificación | No exigir el dígito verificador UPC en la API | Acepté | Igual que en la carga, donde solo genera aviso |
| Tareas | Confirmación de borrado con `window.confirm` o con un diálogo propio | Elegí el diálogo propio con el elemento `<dialog>` nativo | Accesible y sin dependencias |
| Implementación | Dockerfile de la web (T026) y nginx como único origen (T027) | Lo dejé fuera de esta entrega; el compose levanta `db` y `api`, y `stack.sh` arranca la web con npm en el puerto 3001 | Por tiempo, para priorizar el Front obligatorio |
| Implementación | NestJS 12 según el plan | Modifiqué: NestJS 11 con TypeScript 5.9 en la API | NestJS 12 solo se distribuye como ESM y Jest no lo carga en Node 22 (requiere Node 24.9); con NestJS 11 en CommonJS las pruebas corren. Documentado en research.md §1. |
| Implementación | Usar jose para leer el JWT en el Front | Descarté jose: el BFF decodifica el payload sin verificar la firma, solo para decidir qué mostrar | jose tiene el mismo problema de ESM con Jest. No reduce la seguridad: la API verifica la firma HS256 en cada petición y la interfaz no autoriza nada. |
| Revisión de código | /simplify propuso 12 mejoras | Acepté 9 (commits refactor(api)) y descarté 3: validar tipos de csv-parse con un callback, volver privadas funciones que usan T011, T016 y T019, y unir los conteos de la carga en una sola consulta | Las 3 descartadas no mejoraban la claridad: la validación actual es explícita, esas funciones se reutilizan y los conteos separados se leen y prueban mejor. |
| Revisión de seguridad | /security-review: sin hallazgos de severidad alta o media; 4 observaciones | Corregí ActionNotice con Object.hasOwn. Mantuve el resto: contraseñas conocidas (las exige el PDF; se cambian con user:reset-password), puerto de PostgreSQL publicado (viene así en el compose entregado, que no modifiqué) y token vigente tras cambiar la contraseña (expira en 1 h; impacto bajo) | Corregir lo barato y real, y documentar lo que es requisito del PDF o riesgo aceptado. |
| Revisión de estructura | La API traducía el UPC duplicado con `ConflictException` dentro del servicio y del repositorio | Lo detecté y modifiqué: error de dominio `UpcAlreadyExistsError` (extiende `DomainError`, sin `@nestjs/common`) y el filtro global lo traduce a 409 con un mapa explícito | La capa de negocio no debe conocer HTTP; la respuesta y el e2e de 409 no cambiaron |
| Revisión de estructura | Los `*.fixture.ts` de prueba vivían en `src/` y solo se excluían del build por nombre | Lo detecté y modifiqué: los moví a `apps/api/test/fixtures/` y `tsconfig.build.json` excluye `test/` y `**/*.spec.ts` | Las ayudas de prueba quedan fuera del código de producción; `dist/` no contiene fixtures ni specs |
| Rediseño | Tabla de datos con búsqueda, filtros y paginación, y restilizado con Tailwind CSS v4 | Lo hice en la rama `feat/web-tailwind-datatable` con dos subagentes y la uní a `main` con `--no-ff` solo después de verificar lint, pruebas, e2e, build y el stack por curl | Proteger `main`: si algo fallaba, la rama quedaba sin unir |
| Revisión de código | /code-review encontró 6 hallazgos (3 importantes, 1 preexistente y 2 menores) | Corregí los 3 importantes (borrador de búsqueda que reaparecía, categoría desconocida en la URL, error de subcategorías que no se ocultaba) y el preexistente de `page` enorme (400 en la API y página limitada en la web). Mantuve `DomainError` y no reescribí los commits sin (HU-XX) | `DomainError` separa el dominio de HTTP y deja lista la ruta para más errores de dominio; su dependencia inversa desde `common/` queda como mejora conocida. Los commits sin (HU-XX) no se reescriben porque la regla prohíbe amend |
| Infraestructura | nginx publicado en el puerto 80 (URL `http://localhost`) | Cambié el puerto por defecto de nginx a 8088 (`NGINX_PORT`); T026 y la parte de nginx de T027 quedaron hechas en la rama `feat/docker-nginx` y se unieron tras verificarlas | En macOS el puerto 80 lo ocupa el Apache del sistema; con el 80 libre basta configurar `NGINX_PORT=80` |
