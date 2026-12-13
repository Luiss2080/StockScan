# Plan de pruebas — StockScan

## Estrategia
| Nivel | Qué cubre | Cómo |
|---|---|---|
| Unitarias | Reglas y cálculos de `src/lib/` | `npm test` |
| Tipos | Todo el proyecto | `npx tsc --noEmit` |
| Datos | Migraciones y consultas | Instalación limpia y actualización sobre datos existentes |
| Manuales | Flujos en teléfono | Casos de abajo |
| Piloto | Uso real | Dos semanas con clientes |

Las pruebas unitarias actuales cubren la validación de formularios. Cada regla nueva suma la suya.

## Casos de la base
| ID | Pasos | Resultado esperado |
|---|---|---|
| CB-01 | Instalar y abrir por primera vez | Se crea la base y se ve la lista vacía |
| CB-02 | Guardar con un campo obligatorio vacío | Avisa qué falta y no guarda |
| CB-03 | Crear un registro y reiniciar la app | El registro sigue |
| CB-04 | Repetir CB-03 en modo avión | Funciona igual |
| CB-05 | Abrir el detalle y agregar un movimiento | El total se actualiza |

## Casos de la propuesta

### HU-01 Escaneo de código de barras

**Pruebas unitarias sugeridas**
- Caso correcto: se abre su ficha o el alta con el código cargado.
- Caso borde: Sin permiso de cámara se puede escribir el código.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-01a | Con datos cargados, escaneo un producto | Se abre su ficha o el alta con el código cargado |
| CP-01b | Forzar el caso borde | Sin permiso de cámara se puede escribir el código |
| CP-01c | Cerrar y abrir la app después de CP-01a | El resultado se conserva |
| CP-01d | Repetir en modo avión | Funciona igual |

### HU-02 Lotes con fecha de vencimiento

**Pruebas unitarias sugeridas**
- Caso correcto: se crea un lote con su cantidad.
- Caso borde: Las ventas descuentan primero del lote que vence antes.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-02a | Con datos cargados, cargo una entrada con vencimiento | Se crea un lote con su cantidad |
| CP-02b | Forzar el caso borde | Las ventas descuentan primero del lote que vence antes |
| CP-02c | Cerrar y abrir la app después de CP-02a | El resultado se conserva |
| CP-02d | Repetir en modo avión | Funciona igual |

### HU-03 Alertas por días restantes

**Pruebas unitarias sugeridas**
- Caso correcto: veo lotes que vencen en 30, 15 y 7 días.
- Caso borde: Un lote sin existencias no alerta.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-03a | Con datos cargados, abro Alertas | Veo lotes que vencen en 30, 15 y 7 días |
| CP-03b | Forzar el caso borde | Un lote sin existencias no alerta |
| CP-03c | Cerrar y abrir la app después de CP-03a | El resultado se conserva |
| CP-03d | Repetir en modo avión | Funciona igual |

### HU-04 Lista sin rotación

**Pruebas unitarias sugeridas**
- Caso correcto: veo productos sin ventas y su costo.
- Caso borde: Un producto recién cargado no cuenta como sin rotación.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-04a | Con datos cargados, elijo un período | Veo productos sin ventas y su costo |
| CP-04b | Forzar el caso borde | Un producto recién cargado no cuenta como sin rotación |
| CP-04c | Cerrar y abrir la app después de CP-04a | El resultado se conserva |
| CP-04d | Repetir en modo avión | Funciona igual |

### HU-05 Sugerencia de oferta

**Pruebas unitarias sugeridas**
- Caso correcto: se propone un descuento según los días restantes.
- Caso borde: El precio sugerido no baja del costo sin advertirlo.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-05a | Con datos cargados, abro un lote en alerta | Se propone un descuento según los días restantes |
| CP-05b | Forzar el caso borde | El precio sugerido no baja del costo sin advertirlo |
| CP-05c | Cerrar y abrir la app después de CP-05a | El resultado se conserva |
| CP-05d | Repetir en modo avión | Funciona igual |

### HU-06 Reporte de pérdidas evitadas

**Pruebas unitarias sugeridas**
- Caso correcto: veo lo vendido de lotes en alerta y lo perdido.
- Caso borde: Una venta anterior a la alerta no cuenta.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-06a | Con datos cargados, abro el reporte mensual | Veo lo vendido de lotes en alerta y lo perdido |
| CP-06b | Forzar el caso borde | Una venta anterior a la alerta no cuenta |
| CP-06c | Cerrar y abrir la app después de CP-06a | El resultado se conserva |
| CP-06d | Repetir en modo avión | Funciona igual |

## Permisos y errores
- [ ] Denegar cada permiso y comprobar que hay alternativa o explicación.
- [ ] Llenar 1.000 registros y revisar que las listas sigan fluidas.
- [ ] Actualizar desde la versión anterior sin perder datos.

## Lista antes de publicar
- [ ] Todos los casos en verde en un teléfono Android real.
- [ ] Respaldo y restauración probados.
- [ ] Textos revisados.

## Registro de ejecución
| Fecha | Versión | Teléfono | Casos fallidos | Notas |
|---|---|---|---|---|
| | | | | |
