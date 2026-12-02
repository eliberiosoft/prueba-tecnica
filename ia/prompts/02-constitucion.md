# 02 · Constitución

## Prompt

```text
/speckit-constitution Lee PruebaTecnica_Productos_UPC.pdf. Las historias las escribió un PO no técnico: cumplimos la intención de negocio, y los requisitos inseguros se sustituyen y se documentan en el README. Principios:
1. JWT_SECRET solo en la API; HS256 fijo; expira en 1h. Sin X-Jwt-Secret.
2. POST /auth/login con credenciales en el body y un único mensaje 401.
3. Contraseñas con argon2 y un comando para que soporte las restablezca.
4. La API recibe el token en Authorization: Bearer. Borrado con DELETE /products/:id.
5. Sesión en cookie httpOnly, SameSite=Strict y Secure en producción, gestionada por rutas /bff de Next.js que reenvían a la API con Bearer. El navegador nunca recibe el token. Verificar el header Origin en las escrituras. Sustituye el localStorage de HU-03 criterio 4.
6. La auditoría (fechas y usuario) la define la API según el token.
7. upcCode es texto de 12 dígitos, con CHECK y UNIQUE; duplicado devuelve 409.
8. Error 500: mensaje genérico y requestId; el detalle solo en el log.
9. El navegador usa un solo origen a través de nginx; sin CORS abierto. Carga por comando, sin endpoint.
10. Se versiona .env.example, nunca .env; el script lo crea con un JWT_SECRET aleatorio.
11. Fechas UTC YYYY-MM-DDTHH:mm:ssZ sin milisegundos.
12. Permisos aplicados en la API; pruebas para cada regla de negocio.
13. Monorepo con npm workspaces; todo el stack se levanta con un comando.
14. Código limpio según CLAUDE.md.
```

## Resumen

- `.specify/memory/constitution.md` v1.0.0 (copia en `ia/planes/constitution.md`) con los 14
  principios (I–XIV), cada uno con reglas MUST y su razón.
- Sección "Sustitución de requisitos inseguros": tabla con cada requisito del PDF, su riesgo y la
  alternativa, para documentarla en el `README.md`.
- Sección "Flujo de trabajo y puertas de calidad" tomada de `CLAUDE.md`, y gobernanza con
  versionado semántico.
- Hallazgo: `data/productos.csv` trae UPC duplicados (`731135748917`, `778100434956`) y no válidos
  (`10433218194`, `4.24E+11`, `32871O122691`, uno con espacios) y una fila con una coma sin comillas
  (Id 118). Esto choca con HU-01 criterio 3 ("cargar todas las filas"). La constitución no relaja
  `CHECK` ni `UNIQUE` y exige que ninguna fila se pierda en silencio; el tratamiento concreto queda
  para la especificación.
