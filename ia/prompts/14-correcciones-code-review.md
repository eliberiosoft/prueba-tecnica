# 14 · Correcciones de /code-review

## Prompt

```text
Corrige en main estos hallazgos de /code-review, un commit por hallazgo con su prueba, y push después de cada commit:
1. fix(web) product-filters.tsx: el borrador de búsqueda se queda tras navegar. Reinicia searchDraft cuando cambie query.search (o pon key={query.search} en el input) y llama a setSearchDraft(null) después del navigate con debounce. Prueba: tras "Limpiar filtros", el input queda vacío y al salir del campo no vuelve la búsqueda anterior. (HU-02)
2. fix(web) products/page.tsx: un categoryCode desconocido en la URL se sigue enviando a la API. Si la categoría no existe, redirige a la misma URL sin categoryCode ni subCategoryCode. (HU-02)
3. fix(web) product-filters.tsx: el error de carga de subcategorías se queda en pantalla. Muéstralo solo mientras no haya opciones (subcategoryOptions === null) y límpialo cuando las props del servidor traigan la categoría seleccionada; quita aria-invalid en ese caso. (HU-E3)
4. fix(api) product-query.dto.ts: un page enorme provoca un 500. Agrega @Max con un límite seguro (Number.MAX_SAFE_INTEGER dividido por el pageSize máximo) para que responda 400, y limita también parsePage en la web. Prueba unitaria del DTO y caso e2e. (HU-02)
Antes de cada commit: lint y pruebas del workspace que cambió. Al final: npm run build -w apps/web.
No corrijas los dos nits. Agrega a la tabla de ia/README.md: la revisión /code-review encontró 6 hallazgos; corregí los 3 importantes y el preexistente del page. Mantuve DomainError porque separa el dominio de HTTP y deja lista la ruta para más errores de dominio; su dependencia inversa desde common/ queda como mejora conocida. Los commits sin (HU-XX) no se reescriben porque la regla prohíbe amend. Commit docs(ia), push y muéstrame git log --oneline -6.
```

## Resumen

- Cinco commits `fix`, cada uno con push (el hallazgo 4 son dos commits porque no se mezclan
  `apps/api` y `apps/web`). La lógica de los componentes se extrajo a funciones puras en `lib/`
  para probarla con Jest sin DOM.
  1. `lib/search-draft.ts`: el borrador recuerda la búsqueda de la URL sobre la que se escribió y se
     descarta si la URL cambia por otra vía; además se limpia tras la navegación con debounce.
  2. `withoutUnknownCategory`: una categoría inexistente redirige a la misma URL sin
     `categoryCode` ni `subCategoryCode` (verificado: 307 a `/products?search=agua`).
  3. `lib/subcategory-filter.ts`: el error de subcategorías y `aria-invalid` solo se muestran
     mientras no hay opciones.
  4. API: `page` con `@Max(Math.floor(MAX_SAFE_INTEGER / 100))` responde 400 (unitaria y e2e;
     verificado contra PostgreSQL: página enorme 400, página máxima 200 sin error de SQL). Web:
     `parsePage` limita al mismo máximo y la página fuera de rango redirige a la última.
- Pruebas: API 170 unitarias y 26 e2e; web 109. `npm run build -w apps/web` en verde y
  `stack.sh up` verificado por curl.
- Los dos nits no se corrigieron, por pedido del usuario.
