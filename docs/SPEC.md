# Especificación — StockScan

> Documento vivo. Si una decisión cambia, se actualiza acá primero y después en el código.

## 1. Resumen

**Propuesta de valor:** Alertas de vencimiento y productos sin rotación, con sugerencia de oferta.

**Cliente objetivo:** Farmacias, minimarkets y distribuidoras. **Usuario principal:** dueño o encargado.

**Problema (por validar con entrevistas):** hoy se resuelve con cuaderno, planillas o mensajes sueltos, y cuesta:
- Registrar sin teclear.
- Controlar cada ingreso por separado.
- Actuar antes de perder mercadería.
- Detectar plata inmovilizada.
- Vender antes del vencimiento.
- Demostrar que la app paga su costo.

**Métricas de éxito**
- Cargar un registro nuevo en menos de 1 minuto.
- Encontrar un registro existente en menos de 10 segundos.
- Al menos un cliente del piloto acepta pagar después de dos semanas de uso.

## 2. Alcance

### Ya programado
- Lista principal: ver registros y abrir uno.
- Alta: cargar un registro nuevo con validación.
- Detalle: ver el registro, sus movimientos y el total.

### Incluido en la 1.0
- Editar y borrar registros.
- Escaneo de código de barras.
- Lotes con fecha de vencimiento.
- Alertas por días restantes.
- Lista sin rotación.
- Sugerencia de oferta.
- Reporte de pérdidas evitadas.
- Respaldo y restauración de la base.

### Fuera de la 1.0
- Facturación fiscal.
- Cobros o pagos en línea dentro de la app.
- Publicación en App Store.
- Varios negocios en una misma instalación.

## 3. Reglas de negocio

### Generales
- **RB-01** Ningún registro se guarda sin sus campos obligatorios.
- **RB-02** Los montos son números mayores o iguales a cero, en bolivianos.
- **RB-03** Las fechas se guardan en formato ISO y se muestran en formato local.
- **RB-04** Toda acción que borra o anula pide confirmación.
- **RB-05** Los totales y saldos se calculan desde los movimientos; no se escriben a mano.

### De la propuesta
- **RP-01** Sin permiso de cámara se puede escribir el código.
- **RP-02** Las ventas descuentan primero del lote que vence antes.
- **RP-03** Un lote sin existencias no alerta.
- **RP-04** Un producto recién cargado no cuenta como sin rotación.
- **RP-05** El precio sugerido no baja del costo sin advertirlo.
- **RP-06** Una venta anterior a la alerta no cuenta.

## 4. Historias de usuario y criterios de aceptación

Formato: **Dado** un contexto, **Cuando** el usuario hace algo, **Entonces** pasa algo verificable.

### HU-01 — Escaneo de código de barras

**Como** dueño o encargado **quiero** escaneo de código de barras **para** registrar sin teclear.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando escaneo un producto, entonces se abre su ficha o el alta con el código cargado.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-01, entonces la app lo impide o lo avisa: «Sin permiso de cámara se puede escribir el código».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-02 — Lotes con fecha de vencimiento

**Como** dueño o encargado **quiero** lotes con fecha de vencimiento **para** controlar cada ingreso por separado.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando cargo una entrada con vencimiento, entonces se crea un lote con su cantidad.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-02, entonces la app lo impide o lo avisa: «Las ventas descuentan primero del lote que vence antes».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-03 — Alertas por días restantes

**Como** dueño o encargado **quiero** alertas por días restantes **para** actuar antes de perder mercadería.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando abro Alertas, entonces veo lotes que vencen en 30, 15 y 7 días.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-03, entonces la app lo impide o lo avisa: «Un lote sin existencias no alerta».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-04 — Lista sin rotación

**Como** dueño o encargado **quiero** lista sin rotación **para** detectar plata inmovilizada.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando elijo un período, entonces veo productos sin ventas y su costo.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-04, entonces la app lo impide o lo avisa: «Un producto recién cargado no cuenta como sin rotación».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-05 — Sugerencia de oferta

**Como** dueño o encargado **quiero** sugerencia de oferta **para** vender antes del vencimiento.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando abro un lote en alerta, entonces se propone un descuento según los días restantes.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-05, entonces la app lo impide o lo avisa: «El precio sugerido no baja del costo sin advertirlo».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-06 — Reporte de pérdidas evitadas

**Como** dueño o encargado **quiero** reporte de pérdidas evitadas **para** demostrar que la app paga su costo.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando abro el reporte mensual, entonces veo lo vendido de lotes en alerta y lo perdido.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-06, entonces la app lo impide o lo avisa: «Una venta anterior a la alerta no cuenta».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

## 5. Pantallas y navegación
- `app/index.tsx` — Lista principal.
- `app/nuevo.tsx` — Alta.
- `app/detalle/[id].tsx` — Detalle.
- HU-01: Cámara con lector y alta rápida.
- HU-02: Lista de lotes en la ficha.
- HU-03: Alertas por tramo y aviso local.
- HU-04: Lista filtrable por período.
- HU-05: Precio sugerido y editor de reglas.
- HU-06: Reporte con exportación CSV.

Detalle en [PANTALLAS.md](PANTALLAS.md).

## 6. Modelo de datos
Tablas actuales: `productos`, `ventas`, `movimientos`, `cierres`. Cambios previstos y SQL en [DATOS.md](DATOS.md).

## 7. Casos borde a contemplar
- Base vacía en el primer uso.
- Nombres repetidos, textos muy largos y caracteres especiales.
- Permiso de cámara, ubicación o avisos denegado.
- La app se cierra en medio de un guardado.
- Cambio de fecha o zona horaria del teléfono.
- Sin permiso de cámara se puede escribir el código.
- Las ventas descuentan primero del lote que vence antes.
- Un lote sin existencias no alerta.
- Un producto recién cargado no cuenta como sin rotación.
- El precio sugerido no baja del costo sin advertirlo.
- Una venta anterior a la alerta no cuenta.

## 8. Requisitos no funcionales
- Uso sin conexión en todo lo que no dependa de un servidor.
- Textos en español.
- Listas fluidas con 1.000 registros.
- Botones táctiles de al menos 44 puntos y buen contraste.
- Datos personales mínimos y borrables.

### Capacidades que usa
| Módulo | Para qué |
|---|---|
| expo-sqlite | Datos locales |
| expo-sharing | Compartir archivos |
| expo-camera | Fotos y lectura de códigos |
| expo-notifications | Avisos locales |
| expo-file-system | Leer y escribir archivos |

## 9. Riesgos y mitigaciones
| Riesgo | Mitigación |
|---|---|
| El problema no es lo bastante importante | Entrevistar antes de construir |
| Cargar datos a mano cansa | Medir el tiempo de carga en el piloto |
| Se pierde o daña el teléfono | Respaldo y restauración |
| Permiso denegado | Alternativa manual en cada función |

## 10. Criterios para lanzar la 1.0.0
- [ ] Todas las historias aceptadas.
- [x] `npx tsc --noEmit` y `npm test` sin errores.
- [ ] APK probado en un teléfono limpio y en modo avión.
- [x] Respaldo y restauración probados.
- [ ] Piloto de dos semanas sin errores que impidan trabajar.

## 11. Glosario
- **productos**: tabla con codigo, nombre, categoria, costo, precio, stock, minimo, activo.
- **ventas**: tabla con fecha, total.
- **movimientos**: tabla con producto id, tipo, cantidad, precio unitario, venta id, fecha.
- **cierres**: tabla con fecha, total, efectivo, diferencia.

## 12. Mensajes estándar
| Situación | Mensaje |
|---|---|
| Guardado | Guardado correctamente. |
| Error al guardar | No se pudo guardar. Intenta de nuevo. |
| Campo vacío | Completá este campo. |
| Lista vacía | Todavía no hay registros. |
| Confirmar borrado | ¿Seguro que quieres borrarlo? Esta acción no se puede deshacer. |
| RP-01 | Sin permiso de cámara se puede escribir el código. |
| RP-02 | Las ventas descuentan primero del lote que vence antes. |
| RP-03 | Un lote sin existencias no alerta. |
| RP-04 | Un producto recién cargado no cuenta como sin rotación. |
| RP-05 | El precio sugerido no baja del costo sin advertirlo. |
| RP-06 | Una venta anterior a la alerta no cuenta. |

## 13. Trazabilidad
| Historia | Regla | Pantalla | Datos |
|---|---|---|---|
| HU-01 | RP-01 | Cámara con lector y alta rápida | productos(codigo unico) |
| HU-02 | RP-02 | Lista de lotes en la ficha | lotes(producto_id, vence, cantidad) |
| HU-03 | RP-03 | Alertas por tramo y aviso local | ajustes(dias_alerta) |
| HU-04 | RP-04 | Lista filtrable por período | consulta sobre ventas |
| HU-05 | RP-05 | Precio sugerido y editor de reglas | reglas_oferta(dias, descuento) |
| HU-06 | RP-06 | Reporte con exportación CSV | bajas(lote_id, cantidad, motivo) |

## 14. Documentos relacionados
[PROPUESTA.md](PROPUESTA.md) · [PLANNING.md](PLANNING.md) · [ROADMAP.md](ROADMAP.md) · [BACKLOG.md](BACKLOG.md) · [DATOS.md](DATOS.md) · [PANTALLAS.md](PANTALLAS.md) · [PRUEBAS.md](PRUEBAS.md) · [ARQUITECTURA.md](ARQUITECTURA.md)
