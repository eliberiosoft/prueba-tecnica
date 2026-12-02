# 11 · Pulido de la interfaz con /impeccable

## Prompt

```text
/speckit-implement T024: /impeccable polish apps/web en modo Operate, sin rediseñar, un commit style(web) por mejora, y push.
```

## Resumen

- `/impeccable polish` en modo Operate sobre la web real (login, listado, detalle, edición, diálogo
  de eliminar) en escritorio (1470 px) y móvil (390 px), sin cambiar el diseño, los textos ni el
  comportamiento.
- Cuatro commits `style(web)`, cada uno con push:
  1. acciones de fila compactas en una sola línea (Ver, Editar y Eliminar como enlaces) y ancho de
     contenido de 80 rem para que la tabla entre sin cortar la columna de acciones;
  2. el diálogo de eliminar abierto desde la tabla heredaba `white-space: nowrap` de la celda y
     cortaba el texto: ahora se ajusta;
  3. estados hover y active de los botones secundarios y de peligro, y texto centrado (el botón
     "Ingresar" lo tenía a la izquierda);
  4. cifras tabulares en la tabla y el detalle, separación del subrayado y color de selección.
- La consola mostró un aviso de hidratación causado por un atributo que inyecta una extensión del
  navegador (`cz-shortcut-listen`), no por la app.
- No hay PRODUCT.md ni DESIGN.md; impeccable sugiere `/impeccable init` para documentarlos.
