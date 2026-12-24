# Especificación de la propuesta — StockScan

> Documento vivo. [SPEC.md](SPEC.md) conserva las reglas de la versión base; si algo se contradice, vale lo que dice aquí.

## 1. Resumen
**Propuesta de valor:** Alertas de vencimiento y productos sin rotación, con sugerencia de oferta.

**Cliente objetivo:** Farmacias, minimarkets y distribuidoras. **Usuario principal:** dueño o encargado.

**Problema (por validar):** hoy no pueden registrar sin teclear; ni controlar cada ingreso por separado; ni actuar antes de perder mercadería, o lo hacen a mano.

## 2. Alcance
### Incluido
- Escaneo de código de barras
- Lotes con fecha de vencimiento
- Alertas por días restantes
- Lista sin rotación
- Sugerencia de oferta
- Reporte de pérdidas evitadas

### Fuera de la 1.0
- Facturación fiscal.
- Cobros dentro de la app.
- Publicación en App Store.

## 3. Reglas de negocio
- **RP-01** Sin permiso de cámara se puede escribir el código.
- **RP-02** Las ventas descuentan primero del lote que vence antes.
- **RP-03** Un lote sin existencias no alerta.
- **RP-04** Un producto recién cargado no cuenta como sin rotación.
- **RP-05** El precio sugerido no baja del costo sin advertirlo.
- **RP-06** Una venta anterior a la alerta no cuenta.

## 4. Historias de usuario y criterios de aceptación

### HU-01 — Escaneo de código de barras
**Como** dueño o encargado **quiero** escaneo de código de barras **para** registrar sin teclear.

**Fase:** 2 — Núcleo de la propuesta. **Estimación:** 3 días.

- [x] Dado que uso la app, cuando escaneo un producto, entonces se abre su ficha o el alta con el código cargado.
- [x] Caso borde: Sin permiso de cámara se puede escribir el código.

### HU-02 — Lotes con fecha de vencimiento
**Como** dueño o encargado **quiero** lotes con fecha de vencimiento **para** controlar cada ingreso por separado.

**Fase:** 2 — Núcleo de la propuesta. **Estimación:** 3 días.

- [x] Dado que uso la app, cuando cargo una entrada con vencimiento, entonces se crea un lote con su cantidad.
- [x] Caso borde: Las ventas descuentan primero del lote que vence antes.

### HU-03 — Alertas por días restantes
**Como** dueño o encargado **quiero** alertas por días restantes **para** actuar antes de perder mercadería.

**Fase:** 2 — Núcleo de la propuesta. **Estimación:** 3 días.

- [x] Dado que uso la app, cuando abro Alertas, entonces veo lotes que vencen en 30, 15 y 7 días.
- [x] Caso borde: Un lote sin existencias no alerta.

### HU-04 — Lista sin rotación
**Como** dueño o encargado **quiero** lista sin rotación **para** detectar plata inmovilizada.

**Fase:** 3 — Diferenciador. **Estimación:** 2 días.

- [x] Dado que uso la app, cuando elijo un período, entonces veo productos sin ventas y su costo.
- [x] Caso borde: Un producto recién cargado no cuenta como sin rotación.

### HU-05 — Sugerencia de oferta
**Como** dueño o encargado **quiero** sugerencia de oferta **para** vender antes del vencimiento.

**Fase:** 3 — Diferenciador. **Estimación:** 2 días.

- [x] Dado que uso la app, cuando abro un lote en alerta, entonces se propone un descuento según los días restantes.
- [x] Caso borde: El precio sugerido no baja del costo sin advertirlo.

### HU-06 — Reporte de pérdidas evitadas
**Como** dueño o encargado **quiero** reporte de pérdidas evitadas **para** demostrar que la app paga su costo.

**Fase:** 3 — Diferenciador. **Estimación:** 3 días.

- [x] Dado que uso la app, cuando abro el reporte mensual, entonces veo lo vendido de lotes en alerta y lo perdido.
- [x] Caso borde: Una venta anterior a la alerta no cuenta.

## 5. Pantallas
| Historia | Pantalla |
|---|---|
| HU-01 | Cámara con lector y alta rápida |
| HU-02 | Lista de lotes en la ficha |
| HU-03 | Alertas por tramo y aviso local |
| HU-04 | Lista filtrable por período |
| HU-05 | Precio sugerido y editor de reglas |
| HU-06 | Reporte con exportación CSV |

## 6. Datos sugeridos
Se agregan como migraciones nuevas sobre `src/db/schema.ts`; revisa las tablas existentes antes de crear otra con el mismo nombre.

| Historia | Tablas y campos |
|---|---|
| HU-01 | `productos(codigo unico)` |
| HU-02 | `lotes(producto_id, vence, cantidad)` |
| HU-03 | `ajustes(dias_alerta)` |
| HU-04 | `consulta sobre ventas` |
| HU-05 | `reglas_oferta(dias, descuento)` |
| HU-06 | `bajas(lote_id, cantidad, motivo)` |

## 7. Requisitos no funcionales
- Uso sin conexión en todo lo que no dependa de un servidor.
- Textos en español y montos en bolivianos.
- Acciones destructivas con confirmación.
- Listas fluidas con al menos 1.000 registros.

## 8. Servidor
Ninguna función planificada lo requiere.

## 9. Privacidad
Guardar solo los datos necesarios, pedir consentimiento antes de usar datos de terceros y permitir borrarlos.

## 10. Riesgos
| Riesgo | Mitigación |
|---|---|
| La función no resuelve un problema real | Entrevistar a 5 clientes antes de la fase 2 |
| El cliente no quiere cargar datos a mano | Medir el tiempo de carga en el piloto y simplificar formularios |
| Se pierden los datos si se daña el teléfono | Respaldo y restauración antes del piloto |
| Un permiso denegado bloquea el uso | Toda función con cámara o ubicación tiene alternativa manual |

## 11. Criterios para lanzar
- [ ] Todas las historias aceptadas.
- [x] Respaldo y restauración probados.
- [ ] Piloto de dos semanas sin errores que impidan trabajar.
