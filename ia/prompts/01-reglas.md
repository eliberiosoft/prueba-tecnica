# 01 · Reglas del proyecto

## Prompt

```text
Crea CLAUDE.md con estas reglas y la carpeta ia/ con ia/README.md (herramientas, cómo usé la IA y una tabla vacía "Qué acepté, modifiqué y descarté"), ia/prompts/ e ia/planes/.

Proyecto: npm workspaces con apps/api (NestJS, 3000) y apps/web (Next.js, 3001); infraestructura en services/ (docker-compose y nginx); scripts en scripts/. Todo en español.

Código limpio (nivel senior):
- API por módulos de dominio: controller (solo HTTP), service (reglas de negocio), repositorio TypeORM, y DTOs de entrada y salida con mappers. Nunca devolver entidades.
- Responsabilidad única, inyección de dependencias, funciones cortas, nombres que expliquen la intención, sin números ni textos mágicos.
- TypeScript strict, sin any; configuración validada al arrancar; errores con excepciones de Nest y un filtro global.
- Web: componentes pequeños, acceso a datos solo en lib/ y en las rutas /bff, sin lógica de negocio en la UI.
- ESLint y Prettier sin errores antes de cada commit. Nada de código comentado ni TODO.
- Solo lo que pide el PDF: sin abstracciones "por si acaso".

Calidad con skills:
- Al cerrar cada fase de API: /simplify sobre lo cambiado.
- Al cerrar el Front: /impeccable polish apps/web en modo Operate (app interna), máximo 15 minutos, sin rediseñar.
- Antes de entregar: /code-review y /security-review.

Trabajo:
- Desde este prompt, guarda cada prompt mío literal en ia/prompts/NN-tema.md con un resumen de lo que hiciste.
- Copia spec, plan y tareas a ia/planes/ cuando cambien.
- En ia/README.md no inventes qué acepté, modifiqué o descarté: pregúntame.
- No agregues nada fuera del PDF sin preguntarme.

Commits:
- Un commit por cada documento de planificación y por cada tarea de tasks.md, con el formato tipo(alcance): qué hace (HU-XX).
- Compila, pasan lint y las pruebas antes de cada commit; la prueba va con su código.
- No mezclar apps/api, apps/web y services/. Nunca subir .env. No usar squash ni amend.
- Push al terminar cada fase; luego detente.

Haz commit.
```

## Resumen

- `CLAUDE.md` con las reglas de proyecto, código limpio, skills de calidad, trabajo y commits.
- `ia/README.md` con herramientas, forma de uso y la tabla de decisiones vacía.
- `ia/prompts/` con este prompt e `ia/planes/` lista para spec, plan y tareas.
