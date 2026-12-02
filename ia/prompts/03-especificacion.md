# 03 · Especificación

## Prompt

```text
/speckit-specify Una sola especificación para HU-01 a HU-04 y HU-E1 a HU-E3 del PDF, con sus criterios de aceptación. Donde el PDF contradiga la constitución, indica qué pide, qué haremos y por qué.
Carga de data/productos.csv: las 120 filas se conservan crudas en import_rows con estado y motivo. Números = Id del CSV:
- Normalizar: 107 (espacios), 108 (minúsculas).
- Cargar con aviso: 50 repetido (productos distintos), 106 (dígito verificador), 111 (sin descripción), 117 (modificado antes del alta).
- Rechazar: 2 (segunda copia), 101 (UPC del 9), 103 (11 dígitos), 104 (notación científica), 105 (letra O), 112 (LAC-LEC en BEB), 113 (sin categoría), 114 (sin subcategoría), 115 (30 de febrero), 116 (formato de fecha), 118 (columna de más).
Usar reglas generales, nunca Ids escritos en el código. La subcategoría pertenece a la categoría de su prefijo (LAC-LEC a LAC), sin depender del orden. El Id del CSV se guarda como sourceId no único.
Esperado: 5 categorías, 17 subcategorías, 109 productos, 11 rechazadas. Repetir la carga inserta solo lo que falta: no duplica ni pisa ediciones de usuarios.
Requisito operativo: con Docker encendido, un comando levanta base, API, Front y nginx, aplica migraciones, ejecuta la carga e imprime URL y credenciales.
```

## Resumen

- `specs/001-catalogo-productos-upc/spec.md` (copia en `ia/planes/spec.md`): 8 historias (HU-01 a
  HU-04, arranque con un comando y HU-E1 a HU-E3) con sus criterios de aceptación, 42 requisitos
  funcionales, entidades, criterios de éxito y supuestos.
- Tabla "Diferencias con el PDF": 15 requisitos con lo que pide el PDF, qué haremos y por qué.
- Reglas de la carga escritas como reglas generales (FR-005 a FR-010); los Ids solo aparecen como
  ejemplos.
- Verifiqué contra el CSV: 120 filas, 5 categorías, 17 subcategorías, 109 productos y 11
  rechazadas; el Id 106 es el único con dígito verificador incorrecto; el Id 102
  (`010433218194`) confirma que el UPC debe ser texto.
- Checklist de calidad en `specs/001-catalogo-productos-upc/checklists/requirements.md`.
