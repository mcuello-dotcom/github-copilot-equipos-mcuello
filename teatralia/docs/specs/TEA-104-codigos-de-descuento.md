1. Reglas
R1. El promotor podrá crear códigos de descuento desde el backoffice y definir para cada código su tipo, valor, fecha de caducidad y número máximo de usos.
R2. Un código será de un único promotor y podrá restringirse a un evento concreto.
R3. El comprador podrá introducir un código durante el pago.
R4. El descuento reducirá el importe de las entradas y no reducirá los gastos de gestión.
R5. Un código caducado o que haya alcanzado su máximo de usos no se aplicará al pedido.
R6. Un pedido podrá tener aplicado como máximo un código de descuento.
2. Criterios de aceptación
Para los ejemplos, el pedido PED-2026-0107 contiene las butacas F-12 y F-13 a 3550 céntimos cada una y una entrada VIP a 6000 céntimos. Su subtotal es 13100 céntimos, sus gastos son 270 céntimos —90 céntimos por entrada— y su total inicial es 13370 céntimos.

CA-01 — Porcentaje (R4). Dado PED-2026-0107 y un código válido del 10 %, Cuando el comprador lo aplica, Entonces se descuentan 1310 céntimos del subtotal, los gastos permanecen en 270 céntimos y el total queda en 12060 céntimos.
CA-02 — Importe fijo (R4). Dado PED-2026-0107 y un código válido de importe fijo de 500 céntimos, Cuando el comprador lo aplica, Entonces se descuentan 500 céntimos del subtotal, los gastos permanecen en 270 céntimos y el total queda en 12870 céntimos.
CA-03 — Gastos intactos (R4). Dado PED-2026-0107 y cualquier código válido aplicable, Cuando se calcula el total con el descuento, Entonces los gastos siguen siendo 270 céntimos y no forman parte del importe descontado.
CA-04 — Redondeo (R4). Dado un descuento porcentual cuyo cálculo produzca una fracción de céntimo, Cuando se calcula el descuento, Entonces el importe resultante se expresa en céntimos enteros según la política de redondeo acordada; el modo de redondeo está pendiente de definición.
CA-05 — Caducado (R5). Dado un código cuya fecha de caducidad ya ha pasado, Cuando el comprador intenta aplicarlo, Entonces el código no se aplica al pedido.
CA-06 — Sin usos disponibles (R5). Dado un código que ha alcanzado su número máximo de usos, Cuando el comprador intenta aplicarlo, Entonces el código no se aplica al pedido.
CA-07 — Otro evento (R2). Dado un código limitado a un evento distinto del evento de las entradas del pedido, Cuando el comprador intenta aplicarlo, Entonces el código no se aplica al pedido.
CA-08 — Otro promotor (R2). Dado un código perteneciente a un promotor distinto del promotor del evento del pedido, Cuando el comprador intenta aplicarlo, Entonces el código no se aplica al pedido.
CA-09 — No acumular (R6). Dado un pedido que ya tiene un código aplicado, Cuando el comprador intenta aplicar un segundo código, Entonces el pedido no queda con dos descuentos aplicados.
CA-10 — Alta en el backoffice (R1, R2). Dado un promotor que crea un código en el backoffice, Cuando indica el tipo y valor del descuento, la caducidad, el máximo de usos y, opcionalmente, un evento, Entonces el código queda asociado a ese promotor y con la configuración indicada