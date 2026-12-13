# StockScan: propuesta comercial

**Propuesta de valor:** Alertas de vencimiento y productos sin rotación, con sugerencia de oferta.

**Cliente objetivo:** Farmacias, minimarkets y distribuidoras.

Este documento define las funciones que se van a construir. [SPEC.md](SPEC.md) conserva las reglas de la versión base; si algo se contradice, vale lo que dice aquí.

## Funciones y criterios de aceptación

### P-01 Escaneo de código de barras
- [ ] Escanear un código abre el producto o propone crearlo.

### P-02 Lotes con fecha de vencimiento
- [ ] Un producto admite varios lotes con fechas distintas.

### P-03 Alertas por días restantes
- [ ] Veo los lotes que vencen en 30, 15 y 7 días.

### P-04 Lista sin rotación
- [ ] Listo productos sin ventas en el período elegido.

### P-05 Sugerencia de oferta
- [ ] Se propone un descuento según los días restantes.

### P-06 Reporte de pérdidas evitadas
- [ ] El reporte suma lo vendido de lotes en alerta.

## Servidor
Ninguna función planificada requiere servidor.

## Privacidad
Guardar solo los datos necesarios, pedir consentimiento antes de usar datos de terceros y permitir borrarlos.

## Por validar
Que farmacias, minimarkets y distribuidoras tengan este problema y paguen por resolverlo.
