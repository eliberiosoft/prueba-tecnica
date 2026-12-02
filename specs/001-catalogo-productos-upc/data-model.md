# Data Model: Catálogo de Productos UPC

PostgreSQL 16, esquema creado solo con migraciones de TypeORM (`synchronize: false`). Fechas en
`timestamptz` (UTC). Los nombres de tabla y columna van en `snake_case`; las propiedades de la API en
`camelCase`.

## Diagrama

```text
categories 1 ── N subcategories 1 ── N products 0..1 ── 0..1 import_rows
users (independiente)
```

## categories

| Columna | Tipo | Reglas |
|---|---|---|
| `code` | `varchar(20)` | PK; mayúsculas (`BEB`) |
| `name` | `varchar(100)` | Obligatorio; igual al código (el CSV no trae nombres) |

## subcategories

| Columna | Tipo | Reglas |
|---|---|---|
| `code` | `varchar(30)` | PK; mayúsculas (`BEB-ENE`) |
| `category_code` | `varchar(20)` | FK → `categories.code`, obligatorio |

- `CHECK (code LIKE category_code || '-%')`: la subcategoría pertenece a la categoría de su prefijo.

## products

| Columna | Tipo | Reglas |
|---|---|---|
| `id` | `integer` identidad | PK; es el `:id` de la API |
| `upc_code` | `varchar(12)` | Obligatorio, `UNIQUE`, `CHECK (upc_code ~ '^[0-9]{12}$')` |
| `upc_description` | `varchar(255)` | Opcional |
| `subcategory_code` | `varchar(30)` | FK → `subcategories.code`, obligatorio |
| `source_id` | `integer` | Opcional, no único (Id del CSV) |
| `date_added` | `timestamptz` | Obligatorio |
| `updated_date` | `timestamptz` | Obligatorio |
| `added_by` | `varchar(100)` | Obligatorio |
| `modified_by` | `varchar(100)` | Obligatorio |

- La categoría del producto se obtiene de su subcategoría; no se guarda en el producto, así no puede
  contradecirse (un producto pertenece a una sola SubCategoría).
- Índice por `subcategory_code` y por `(updated_date DESC, id DESC)` para el listado paginado.
- `upcCode` es texto: conserva el cero inicial de `010433218194`.

## import_rows

| Columna | Tipo | Reglas |
|---|---|---|
| `id` | `integer` identidad | PK |
| `fingerprint` | `char(64)` | `UNIQUE`; sha256 del texto crudo y su número de aparición |
| `line_number` | `integer` | Línea del archivo en la que estaba (informativo) |
| `raw` | `text` | Texto crudo de la fila, sin modificar |
| `source_id` | `varchar(50)` | Id leído tal como venía; opcional |
| `status` | `varchar(20)` | `CHECK` en `LOADED`, `NORMALIZED`, `WARNING`, `REJECTED` |
| `reasons` | `text[]` | Motivos en español; vacío si la fila está `LOADED` |
| `product_id` | `integer` | FK → `products.id`, `ON DELETE SET NULL`; nulo si fue rechazada |
| `processed_at` | `timestamptz` | Momento de la carga que la procesó |

- La fila de origen no se borra al eliminar el producto: su huella sigue registrada y la siguiente
  carga no lo vuelve a crear.
- En la UI y en el resumen, los estados se muestran como cargada, normalizada, cargada con aviso y
  rechazada.

## users

| Columna | Tipo | Reglas |
|---|---|---|
| `id` | `integer` identidad | PK |
| `username` | `varchar(100)` | `UNIQUE`; correo (`admin@prueba.local`) |
| `password_hash` | `varchar(255)` | Hash argon2id; nunca sale en una respuesta |
| `role` | `varchar(20)` | `CHECK` en `admin`, `manager` |
| `created_at` | `timestamptz` | Obligatorio |

## Reglas de clasificación de la carga

Funciones puras en `apps/api/src/load/rules/`. Una fila acumula todos sus motivos; el estado sale del
motivo más grave: rechazo > aviso > normalización > cargada.

| Tipo | Regla general | Ejemplo en el CSV |
|---|---|---|
| Rechazo | Número de columnas distinto del encabezado | Id 118 |
| Rechazo | Categoría o subcategoría vacía | Id 113, Id 114 |
| Rechazo | Id no entero | — |
| Rechazo | UPC que no son exactamente 12 dígitos | Id 103, 104, 105 |
| Rechazo | Fecha sin formato `YYYY-MM-DDTHH:mm:ssZ` o inexistente | Id 116, Id 115 |
| Rechazo | Prefijo de la subcategoría distinto de la categoría | Id 112 |
| Rechazo | Copia exacta de una fila anterior | Id 2 (segunda copia) |
| Rechazo | UPC ya usado por una fila anterior válida | Id 101 (UPC del Id 9) |
| Rechazo | UPC ya presente en el catálogo (solo filas nuevas) | — |
| Aviso | sourceId repetido con contenido distinto (todas las filas) | Id 50 |
| Aviso | Dígito verificador UPC incorrecto | Id 106 |
| Aviso | Descripción vacía | Id 111 |
| Aviso | Fecha de modificación anterior a la de alta | Id 117 |
| Normalización | Espacios alrededor de un campo | Id 107 |
| Normalización | Códigos en minúsculas | Id 108 |

Resultado con el archivo entregado: 120 filas; 11 `REJECTED`; 109 productos (2 `NORMALIZED`,
5 `WARNING` y 102 `LOADED`); 5 categorías y 17 subcategorías.

## Transiciones de estado

- Una fila de origen recibe su estado una sola vez, en la carga que la procesa; no cambia después.
- Producto: creado (carga o admin) → editado (admin, actualiza `updated_date` y `modified_by`) →
  eliminado (admin; su fila de origen queda con `product_id` nulo).
