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
