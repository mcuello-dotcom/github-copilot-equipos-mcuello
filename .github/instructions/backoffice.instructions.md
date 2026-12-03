---
applyTo: "teatralia/apps/backoffice/**"
description: Convenciones del backoffice de Teatralia (React)
---
# Backoffice de Teatralia

- Llama a la API solo con `admin<T>(ruta)` de `apps/backoffice/src/api.ts`. Nunca `fetch` directo: `admin` pone el token del promotor.
- Carga los datos de una pantalla con el hook `useAdmin<T>(ruta)` del mismo fichero.
- Importes con `formatEuros(cents)` y fechas con `formatDate(iso)` de `@teatralia/ui`. Nunca formatees a mano.
- Cada pantalla es un `<section className="card">` con su `<h2>`; los errores, en `<p role="alert">`.
- Una pantalla nueva se registra en `NAV` y en el enrutado por hash de `main.tsx`.
- Sin librerías nuevas de UI ni de estado: React y estilos en línea, como el resto.
- Los estados (`on_sale`, `paid`, `refunded`…) se muestran con `label()` de `operations.tsx`. Si hace falta en otro fichero, exporta `label` e impórtalo: nunca copies `STATUS_LABEL`.
