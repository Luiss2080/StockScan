# Estado del código

## Ya funciona (versión 1.0.0 sin publicar)
- Acceso: login con cuentas por negocio (dueño y encargado), registro del negocio, bienvenida de 3 pasos, intentos fallidos limitados.
- Inicio (`app/index.tsx`): resumen del negocio, accesos, «Vencen pronto» y actividad reciente.
- Productos (`app/productos.tsx`): buscador, filtros (por agotarse, en alerta, favoritos, sin stock), categorías y orden.
- Alta y edición (`app/nuevo.tsx`), con código escaneado o interno y primera entrada con vencimiento; borrado con confirmación (`useAccionesProducto`).
- Ficha (`app/detalle/[id].tsx`): stock calculado desde los lotes, lotes en orden de salida, entrada, baja, oferta y movimientos.
- HU-01 escáner (`app/escaneo-codigo-barras.tsx`) con cámara, sonido y vibración; sin permiso o en la web se escribe el código (RP-01).
- HU-02 lotes (`app/lotes-fecha-vencimiento.tsx`); las ventas descuentan primero del lote que vence antes (RP-02).
- HU-03 alertas por tramo de 7, 15 y 30 días y recordatorio diario local (`app/alertas-dias-restantes.tsx`); un lote agotado no alerta (RP-03).
- HU-04 lista sin rotación por período con costo inmovilizado (`app/lista-sin-rotacion.tsx`); los recién cargados no cuentan (RP-04).
- HU-05 sugerencia de oferta y editor de reglas (`app/sugerencia-oferta.tsx`, `app/reglas-oferta.tsx`); avisa si baja del costo (RP-05).
- HU-06 reporte mensual de pérdidas evitadas con CSV (`app/reporte-perdidas-evitadas.tsx`); una venta anterior a la alerta no cuenta (RP-06).
- Venta de varios productos (`app/vender.tsx`), historial (`app/historial.tsx`), cierre diario (`app/cierre-diario.tsx`) y estadísticas (`app/estadisticas.tsx`).
- Equipo, respaldo y restauración, preferencias (tema claro, oscuro o sistema y tamaño de letra), avisos, ayuda y reclamos.

Probado con `npm test` y en la versión web (capturas en `docs/capturas/`). Falta probarlo en un teléfono Android real.

## Siguiente (ver [PLAN.md](PLAN.md))
- [x] Editar y borrar registros
- [x] Escanear el código con la cámara
- [x] Venta de varios productos
- [x] Alertas de vencimiento
- [x] Productos sin movimiento
- [x] Cierre diario
- [ ] Probar en un teléfono, generar el APK y hacer el piloto

## Cómo empezar
```bash
npm install
npm run web      # http://localhost:8101
npx expo start   # Expo Go en el teléfono
```
Cuentas de prueba en [CREDENCIALES.md](CREDENCIALES.md).
