---
description: Explica una carpeta de Teatralia a alguien que llega nuevo, citando ficheros y líneas
agent: ask
argument-hint: carpeta=teatralia/services/...
---
Explica la carpeta `${input:carpeta:teatralia/services/...}` de Teatralia a alguien del equipo que no la ha abierto nunca.

Usa #codebase y responde con estas secciones, en español:

1. **Para qué sirve**, en dos frases, en el lenguaje del negocio (promotores, pedidos, entradas).
2. **Ficheros clave**: tabla fichero | qué hace | función o ruta principal.
3. **Cómo se arranca y cómo se prueba**: comandos exactos que existan en el repositorio.
4. **Datos o valores que hay que conocer** (puertos, tarjetas de prueba, ids de ejemplo).

Cita `fichero:línea` en cada afirmación. Si algo no está en el código, escribe «no aparece en el código»: no lo deduzcas.
