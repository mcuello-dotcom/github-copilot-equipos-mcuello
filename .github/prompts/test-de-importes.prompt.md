---
description: Tests vitest para una función que calcula o muestra importes en céntimos
agent: agent
argument-hint: funcion=nombreDeLaFuncion (con su fichero abierto)
---
Escribe tests con vitest para la función `${input:funcion}` del fichero ${file}.

Reglas:
- Pon el test en la carpeta `test/` del mismo paquete, con el nombre del fichero (`<fichero>.test.ts`).
- Los importes de entrada son enteros en céntimos. Usa datos reales de Teatralia cuando existan
  (pedido de referencia PED-2026-0107: 133,70 € = 13370 céntimos).
- Cubre como mínimo: un caso normal, 0, un importe de un céntimo, un importe grande y un negativo (reembolso).
- Cada `expect` compara con un valor exacto que hayas calculado tú, no con lo que devuelva la función.
- Ejecuta solo ese test con `npx vitest run <ruta del test>` desde `teatralia/` y enséñame la salida.
- Si un test falla, no cambies la función: dime si el fallo está en el test o en la función y por qué.
