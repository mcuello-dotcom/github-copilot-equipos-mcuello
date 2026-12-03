# Teatralia: instrucciones para Copilot

Plataforma SaaS de venta de entradas. El código está en `teatralia/`: API Fastify + PostgreSQL (`services/api`),
pasarela emulada (`services/payments`), correo por cola BullMQ (`services/notifier`) y apps React (`apps/`).

## Convenciones

- Importes: enteros en céntimos (`price_cents`, `total_cents`). Nunca euros con decimales. Comisión en puntos básicos (`commission_bps`: 750 = 7,5 %).
- Ids con prefijo: promotores `TN-FARO`, recintos `VN-FARO`, eventos `EV-FARO-0042`, pedidos `PED-2026-0107`, reembolsos `RE-PED-2026-0107-1`, incidencias `INC-0001`.
- SQL siempre parametrizado (`pool.query(sql, [valores])` con `$1`, `$2`…). Nunca valores concatenados en el SQL. Sin `SELECT *` en endpoints nuevos.
- Errores de la API: `throw new HttpError(status, 'mensaje')` de `services/api/src/errors.ts`.
- Mensajes al usuario en español, en minúscula y sin punto final (`'pedido no encontrado'`).
