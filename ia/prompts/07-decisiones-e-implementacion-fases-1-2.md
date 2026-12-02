# 07 · Decisiones e implementación de las fases 1 y 2

## Prompt

```text
1. Sí, commits sin (HU-XX) en las tareas que no corresponden a una historia.
2. Sí al diálogo propio en T022, usando el elemento <dialog> nativo, accesible y sin dependencias.
Anota en la tabla de ia/README.md estas decisiones mías: la carga se procesa una sola vez por fila con huella del contenido y respeta eliminaciones y ediciones (elegí la opción A); el Id 50 carga ambas filas con aviso; no se exige el dígito verificador en la API; diálogo propio en lugar de window.confirm. Haz commit docs(ia).

/speckit-implement Fases 1 y 2 seguidas (T001 a T010). Por cada tarea: implementa siguiendo CLAUDE.md, prueba, márcala como hecha en tasks.md y haz commit. Al cerrar la fase 2: lint, todas las pruebas, /simplify sobre lo cambiado (cada mejora en un commit refactor) y ejecuta la carga dos veces contra la base para mostrarme los totales (5, 17, 109 y 11) y que la segunda no duplica. Haz push, muéstrame git log --oneline y detente.
```

## Resumen

- `ia/README.md`: cuatro decisiones del usuario en la tabla "Qué acepté, modifiqué y descarté".
- T022 en `tasks.md` (y su copia): diálogo con `<dialog>` nativo.

### Implementación (fases 1 y 2)

- T001–T010 hechas, una por commit y marcadas en `tasks.md`.
- Fase 1: workspace con Prettier, `apps/api` (NestJS, TypeScript strict, ESLint, Jest, configuración
  validada al arrancar, TypeORM conectado al PostgreSQL de `services/`) y `apps/web` (Next.js 16
  standalone, ESLint, Jest, `lib/config.ts` validado).
- Fase 2: entidades y migración inicial con `CHECK` y `UNIQUE`; lector CSV con texto crudo y huella;
  reglas por fila y entre filas como funciones puras, cada una probada con su fila del CSV; carga
  transaccional como siembra por huella; comandos `npm run migration:run` y `npm run load` con
  resumen.
- Desviación del plan: NestJS 12 es solo ESM y Jest no lo carga en Node 22, así que la API usa
  NestJS 11 (CommonJS) con TypeScript 5.9. Queda registrado en `research.md` §1.
- `/simplify` con 4 revisores (reutilización, simplificación, eficiencia y altitud): 9 commits
  `refactor(api)`. Omitidos: cambiar el type guard de csv-parse por `on_record`, volver privadas
  funciones que usarán T011, T016 y T019, y juntar los conteos en una sola consulta SQL.
- Verificación contra PostgreSQL: la primera carga da 5 categorías, 17 subcategorías, 109 productos
  y 11 rechazadas de 120 filas; la segunda inserta 0.
- `next dev` generó `apps/web/AGENTS.md` (aviso de Next.js 16); se versiona porque Next lo recrea.
