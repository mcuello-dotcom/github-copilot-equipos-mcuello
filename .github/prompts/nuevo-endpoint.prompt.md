---
description: Crea un endpoint de la API de Teatralia con las convenciones del equipo
agent: agent
argument-hint: metodo=GET ruta=/api/admin/... que="qué devuelve o qué cambia"
---
Crea el endpoint `${input:metodo:GET, POST, PATCH…} ${input:ruta:/api/admin/…}` en la API de Teatralia.

Qué hace: ${input:que:qué devuelve o qué cambia}

Requisitos:
1. Ponlo en `teatralia/services/api/src/routes/admin.ts` si la ruta empieza por `/api/admin` (o en `public.ts` si empieza por `/api/public`), junto a los endpoints del mismo recurso.
2. Backoffice: el promotor sale de `adminOf(req)` y toda consulta filtra por su `tenant_id`. Lo que es de otro promotor responde 404, igual que lo que no existe.
3. Valida el formato del id de la ruta con una expresión regular de su prefijo y los valores del cuerpo; si no valen, `HttpError(400, …)` antes de consultar.
4. SQL parametrizado con `$1`, `$2`…; devuelve solo las columnas necesarias, nunca `SELECT *`.
5. Errores con `HttpError` de `services/api/src/errors.ts`, mensajes en español, en minúscula y sin punto final.
6. No cambies otros endpoints ni otros ficheros.

Al terminar, dame tres comandos `curl` contra `localhost:3000` con la cabecera `authorization: Bearer faro-dev-token`:
el caso bueno, un id de otro promotor y una entrada no válida, con la respuesta que esperas de cada uno.
