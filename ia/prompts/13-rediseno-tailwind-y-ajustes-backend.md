# 13 · Rediseño con Tailwind, tabla de datos y ajustes de arquitectura del backend

## Prompt

```text

Trabaja en la rama feat/web-tailwind-datatable creada desde main. No toques main hasta el paso final. Coordina dos subagentes en paralelo, cada uno con rutas exclusivas; tú (la sesión principal) eres el único que edita specs/, README.md, ia/ y hace la unión.

Contrato compartido, fíjalo antes de lanzarlos:
GET /products?search=&categoryCode=&subCategoryCode=&page=&pageSize= → { items, page, pageSize, total }
- search: opcional, trim, máximo 100 caracteres; busca en descripción o UPC.
- categoryCode y subCategoryCode: opcionales, se normalizan a mayúsculas.
- Los filtros se aplican antes de paginar; el total refleja los filtros.

SUBAGENTE API (solo apps/api)
1. Error de dominio para el UPC duplicado:
   - Crea un error de dominio base (DomainError) y UpcAlreadyExistsError con el mensaje "El código UPC ya existe", sin dependencias de @nestjs/common.
   - ProductsRepository lanza UpcAlreadyExistsError al detectar la violación única 23505, y ProductsService lanza el mismo error cuando upcCodeIsTaken. Ninguno de los dos importa excepciones HTTP para este caso.
   - El filtro global traduce los errores de dominio a HTTP con un mapa explícito (UpcAlreadyExistsError → 409), conservando el formato de respuesta actual con requestId.
   - Ajusta las pruebas unitarias; el e2e de 409 debe seguir pasando sin cambios en la respuesta.
2. Ayudas de prueba fuera del build:
   - Mueve los *.fixture.ts de src/ a test/fixtures/ y actualiza los imports.
   - tsconfig.build.json excluye test/ y **/*.spec.ts. Verifica tras npm run build -w apps/api que dist/ no contiene fixtures ni specs.
3. Filtros del listado según el contrato:
   - Extiende ProductQueryDto con class-validator.
   - En el repositorio: ILIKE parametrizado sobre descripción y UPC, escapando % y _ del texto del usuario; igualdad por códigos. Mantén el orden y el total.
   - Pruebas del DTO y del filtrado, y casos e2e de GET /products con search, categoryCode y un search que contenga %.
Commits separados: refactor(api) para el error de dominio, chore(api) para los fixtures, feat(products) para los filtros y test(api) para el e2e. Antes de cada commit: npm run lint -w apps/api y npm test -w apps/api.

SUBAGENTE WEB (solo apps/web)
1. Tailwind CSS v4 con @tailwindcss/postcss (postcss.config.mjs) y @import "tailwindcss" en globals.css. Elimina las clases CSS propias que queden sin uso.
2. Estilo de aplicación administrativa limpia similar a Tailwind UI, escrito desde cero con utilidades de Tailwind. Sin copiar componentes de Tailwind UI (son de pago) ni agregar librerías de componentes. Paleta neutra con un color de acento, foco visible, contraste AA y diseño adaptable a móvil.
3. Tabla de datos en /products, según el contrato:
   - Barra de herramientas: búsqueda con debounce de 300 ms, filtro de categoría, filtro de subcategoría dependiente (se limpia al cambiar la categoría) y botón para limpiar.
   - Estado en la URL (search, categoryCode, subCategoryCode, page y pageSize); al cambiar un filtro vuelve a la página 1.
   - Paginación con "Mostrando X–Y de Z", anterior, siguiente y tamaño de página (10, 20, 50).
   - Encabezado fijo, filas con hover, cifras tabulares, y acciones por fila: ver para todos; editar y eliminar solo para admin.
   - Estados vacío, de carga y de error.
   - Verifica que el proxy /bff reenvíe la query string.
4. Restiliza login, encabezado de sesión, detalle, formulario, diálogo de eliminar, avisos y errores de campo. Mantén la lógica, las rutas /bff, los roles y los textos.
Commits: chore(web) para configurar Tailwind, feat(web) para la tabla de datos y style(web) por cada pantalla. Antes de cada commit: npm run lint -w apps/web, npm test -w apps/web y npm run build -w apps/web.

REGLAS PARA LOS DOS
- Commit solo con sus rutas (git commit -- <rutas>); si el índice de git está ocupado, reintenta.
- Push de la rama tras cada commit; si lo rechaza, git pull --rebase y reintenta.
- No editan specs/, README.md ni ia/.

CIERRE (sesión principal)
1. Cuando terminen los dos: actualiza el contrato de GET /products en specs/001-catalogo-productos-upc/contracts, la tabla de endpoints del README, y en research.md el error de dominio y la exclusión de fixtures. Commit docs.
2. Ejecuta npm run lint, npm test, npm run test:e2e -w apps/api y npm run build. Levanta ./scripts/stack.sh up y verifica por curl /bff: login, listado con search y categoryCode, paginación y 409 de UPC duplicado.
3. Solo si todo pasa: git checkout main, git merge --no-ff feat/web-tailwind-datatable y push. Si algo falla, no unas: haz push de la rama y dime qué quedó pendiente.
4. Guarda este prompt en ia/prompts y agrega a la tabla de ia/README.md: los dos ajustes de arquitectura del backend (error de dominio y fixtures fuera del build) como mejoras que detecté en la revisión de estructura, y que el rediseño se hizo en una rama y se unió tras verificarlo.
5. Muéstrame git log --oneline -20 y cómo probarlo en el navegador.
```

## Resumen

- Rama `feat/web-tailwind-datatable` desde `main`; dos subagentes en paralelo con rutas exclusivas.
- API (solo `apps/api`), 4 commits: error de dominio `UpcAlreadyExistsError` traducido a 409 por el
  filtro global; fixtures movidos a `test/fixtures/` y excluidos del build (0 en `dist/`); filtros
  `search`, `categoryCode` y `subCategoryCode` con `ILIKE` parametrizado y `%`, `_` y `\` escapados;
  e2e del listado filtrado. 167 pruebas unitarias y 25 e2e.
- Web (solo `apps/web` y el lockfile en el commit de Tailwind), 8 commits: Tailwind CSS v4 con
  `@tailwindcss/postcss`; tabla de datos con búsqueda (debounce de 300 ms), filtros dependientes,
  estado en la URL, paginación con tamaño de página, estados vacío, de carga y de error; restilizado
  de login, encabezado, detalle, formulario, diálogo y avisos; estilos propios sin uso eliminados.
  94 pruebas.
- Cierre: contrato de `GET /products`, README y `research.md` actualizados; lint, pruebas, e2e,
  build y Prettier en verde; `stack.sh up` y verificación por curl en `/bff` (login, `search=leche`
  11, `categoryCode=beb` 38, combinación 10, `search=%` 0, paginación y 409). Unión a `main` con
  `--no-ff` (`3352976`).
- Desviación anotada por el subagente web: el commit de estilo del login dice HU-01 y corresponde a
  HU-03; no se corrigió porque no se usa amend.
