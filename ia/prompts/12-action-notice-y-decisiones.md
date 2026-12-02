# 12 · Corrección de ActionNotice y decisiones en ia/README.md

## Prompt

```text
Dos tareas. Haz un commit por cada una y push al final.

1. fix(web): validar el parámetro aviso contra claves propias en ActionNotice
En apps/web/src/components/products/action-notice.tsx, NOTICES[notice] con notice = "constructor", "toString" o "__proto__" devuelve propiedades de Object.prototype en lugar de undefined, y eso puede romper el render. Corrígelo así:
- Declara NOTICES como objeto `as const` y deriva el tipo `NoticeKey = keyof typeof NOTICES`.
- Agrega el type guard `isNoticeKey(value: string): value is NoticeKey` con `Object.hasOwn(NOTICES, value)`.
- ActionNotice devuelve null si notice es undefined o no pasa el guard; si lo pasa, muestra NOTICES[notice].
- Mantén la misma API del componente (prop notice: string | undefined) y el mismo marcado (role="status").
- Pruebas en apps/web, con el mismo patrón que las existentes: muestra el mensaje para creado, actualizado y eliminado; devuelve null para undefined, "", "constructor", "toString", "__proto__" y "hasOwnProperty".
- Antes del commit: npm run lint -w apps/web, npm test -w apps/web y npm run build -w apps/web.
Mensaje: fix(web): validar el parámetro aviso con Object.hasOwn en ActionNotice (HU-02)

2. docs(ia): registrar decisiones de implementación y de la revisión de seguridad
Agrega estas cuatro filas al final de la tabla "Qué acepté, modifiqué y descarté" de ia/README.md, con las columnas existentes (Fase | Propuesta de la IA | Decisión | Por qué). No cambies las filas que ya están:
[cuatro filas: NestJS 11, jose, /simplify y /security-review]
Mensaje: docs(ia): registrar decisiones de implementación y de la revisión de seguridad

Al terminar: git status limpio, push, y muéstrame git log --oneline -3.
```

## Resumen

- `069f54e`: `ActionNotice` valida el aviso con `Object.hasOwn`; 10 pruebas nuevas (Jest de la web
  ahora transforma también `.tsx`).
- `eec7e69`: cuatro filas nuevas en la tabla de `ia/README.md`, con el texto del usuario.
- `git status` no quedó limpio por `.claude/settings.json` (permisos del navegador creados al
  aprobar `localhost:3001` y `localhost:3101`); no se tocó por ser configuración de permisos.
