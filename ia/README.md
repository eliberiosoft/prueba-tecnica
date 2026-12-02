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
