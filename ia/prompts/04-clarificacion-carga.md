# 04 · Clarificación de la carga repetida

## Prompt

```text
A. La carga inicial es una siembra: cada fila del CSV se procesa una sola vez y se respetan las eliminaciones y ediciones del admin. Identifica la fila ya procesada por una huella del contenido crudo de la fila, no por el Id del CSV (el 50 se repite) ni por el número de línea; así, si el archivo recibe filas nuevas, solo esas se procesan. Para volver al estado original está "./scripts/stack.sh reset". Los dos supuestos (Id 50 y dígito verificador) me sirven. Haz el commit y copia la spec a ia/planes/.
```

## Resumen

- `spec.md` pasa a estado Clarified, con la sección "Clarifications" (sesión 2026-12-01).
- FR-002 y FR-013: la carga es una siembra; cada fila se identifica por una huella del contenido
  crudo y se procesa una sola vez. Un producto eliminado o editado no se toca al repetir la carga.
- Ajuste necesario: las dos copias del Id 2 son idénticas, así que la huella incluye el número de
  aparición entre filas idénticas; así las 120 filas quedan registradas sin depender de la línea.
- FR-013a, User Story 5 (escenario 4) y SC-003: `./scripts/stack.sh reset` devuelve el sistema al
  estado original conservando el `.env`.
- Filas nuevas con un UPC que ya está en el catálogo se rechazan con "UPC ya existe en el catálogo".
- Se confirman los supuestos del Id 50 (ambas filas con aviso) y del dígito verificador (no se
  exige).
- Copia de la especificación en `ia/planes/spec.md`.
