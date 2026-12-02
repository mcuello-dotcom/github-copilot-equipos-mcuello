---
description: Revisa un fichero de la API contra las convenciones del equipo sin cambiarlo
agent: ask
---
Revisa ${file} contra las convenciones de [copilot-instructions.md](../copilot-instructions.md).

Devuelve una tabla: convención | cumple (sí / no / no aplica) | `línea` | por qué.
Después, una lista corta con lo que cambiarías, de más a menos grave.

No propongas cambios de estilo que no estén en las convenciones. Si un incumplimiento parece deliberado
(por ejemplo, porque otro sistema espera esa respuesta), dilo en lugar de darlo por error.
No edites ningún fichero.
