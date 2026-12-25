# Auditoría — StockScan

Revisión de la app contra todos sus documentos (ROADMAP, PLANNING, SPEC, BACKLOG, PANTALLAS, DATOS, PRUEBAS,
PROPUESTA, PLAN y ESTADO). La app se reconstruyó sobre la base de AccesoQR (fórmula CrucePass) con la marca turquesa.

## Hallazgos y decisiones
- **Inicio y lista:** PANTALLAS ponía la «Lista principal» en `app/index.tsx`. Ahora `app/index.tsx` es el Inicio con el resumen
  del negocio y la lista completa está en `app/productos.tsx` (pestaña «Productos» de la barra inferior).
- **Stock:** RB-05 pide calcular los saldos desde los movimientos. El stock de cada producto es la suma de sus lotes, y cada
  venta, entrada o baja deja su movimiento con el lote (`src/db/productos.ts`, `src/db/ventas.ts`). La columna vieja
  `productos.stock` se migra a un lote sin vencimiento (migración v2 de `src/db/schema.ts`) y ya no se usa.
- **Fechas:** se guardan con la hora local sin zona (`marcaLocal` en `src/lib/format.ts`). Así una venta de las 21:00 en
  Bolivia (UTC-4) cuenta en su día para el cierre y el reporte (RB-03).
- **Oferta:** el precio de oferta pertenece al lote. Las ventas de ese lote salen con ese precio, y las de los demás lotes
  con el precio normal.
- **Permisos:** el encargado escanea, vende, carga entradas, da de alta, da de baja y cierra caja. Editar, borrar, ofertas,
  reglas, reporte, equipo y respaldo son del dueño (`src/lib/roles.ts`, rutas protegidas en `app/_layout.tsx`).
- **Voseo en los docs:** los mensajes «Intentá de nuevo» de PANTALLAS se pasaron a «Intenta de nuevo» (la app trata de tú).

## Cumplimiento de documentos

Estados: **hecho** (ya estaba), **hecho ahora** (construido en esta entrega), **imposible sin teléfono o servidor externo**.

| Documento | Ítem | Estado | Dónde |
|---|---|---|---|
| SPEC 2 | Lista principal, alta y detalle | hecho ahora | `app/productos.tsx`, `app/nuevo.tsx`, `app/detalle/[id].tsx` |
| SPEC 2 / F1-T4 | Editar registros con el mismo formulario y validación | hecho ahora | `app/nuevo.tsx?id=`, `validarProducto` en `src/lib/producto.ts` |
| SPEC 2 / F1-T5 | Borrar con confirmación y sus datos relacionados | hecho ahora | `borrarProducto` (transacción) en `src/db/productos.ts`, `useAccionesProducto.ts` |
| F1-T3 | La base se crea y migra sola, sin correr en paralelo | hecho ahora | `migrar()` en `src/db/schema.ts`; prueba `src/db/__tests__/migraciones.test.ts` |
| F1-T6 | Pruebas de edición y borrado | hecho ahora | `src/db/__tests__/ventas.test.ts`, `src/lib/__tests__/inventario.test.ts` |
| F1-T1 / F1-T2 | Abrir en Expo Go y probar en modo avión | imposible sin teléfono | Probado en la versión web (puerto 8101) |
| HU-01 / F2-T1 | `productos(codigo unico)` con consultas | hecho ahora | columna `codigo TEXT UNIQUE` en `schema.ts`, `buscarPorCodigo` |
| HU-01 / F2-T2 | Reglas con pruebas, incluido RP-01 | hecho ahora | `validarCodigo`, `MENSAJE_SIN_CAMARA` en `src/lib/codigos.ts`; pruebas HU-01 |
| HU-01 / F2-T3 | Cámara con lector y alta rápida | hecho ahora | `app/escaneo-codigo-barras.tsx`, `src/components/escaner/*` |
| HU-01 / F2-T4 | Estados vacío, carga y error | hecho ahora | `Manual.tsx`, `Resultado.tsx`, ilustración sin cámara |
| HU-01 RP-01 | Sin permiso de cámara se puede escribir el código | hecho ahora | pantalla de permiso con «Escribir código»; en la web siempre manual |
| HU-02 / F2-T6 | `lotes(producto_id, vence, cantidad)` | hecho ahora | tabla `lotes` (v2), `src/db/lotes.ts` |
| HU-02 / F2-T7 | RP-02: primero el lote que vence antes | hecho ahora | `ordenarFefo`, `planificarVenta`; pruebas HU-02 y FEFO en la base |
| HU-02 / F2-T8 | Lista de lotes en la ficha | hecho ahora | `app/detalle/[id].tsx` («Sale primero»), `app/lotes-fecha-vencimiento.tsx` |
| HU-02 / F2-T9 | Estados vacío, carga y error | hecho ahora | `Aviso` con `vacios.lotes`, `Cargando`, reintentar |
| HU-03 / F2-T11 | `ajustes(dias_alerta)` | hecho ahora | `leerDiasAlerta`/`guardarDiasAlerta` en `src/db/reglas.ts` |
| HU-03 / F2-T12 | RP-03: un lote sin existencias no alerta | hecho ahora | `debeAlertar`, `tramoAlerta`; pruebas HU-03 |
| HU-03 / F2-T13 | Alertas por tramo y aviso local | hecho ahora | `app/alertas-dias-restantes.tsx`, `src/lib/notificaciones.ts` (8:00 diario) |
| HU-03 / F2-T14 | Estados vacío, carga y error | hecho ahora | «Nada por vencer», `Cargando` |
| HU-04 / F3-T1 | Consulta sobre ventas | hecho ahora | `productosSinRotacion` en `src/db/reportes.ts` |
| HU-04 / F3-T2 | RP-04: un recién cargado no cuenta | hecho ahora | `sinRotacion`; pruebas HU-04 |
| HU-04 / F3-T3 | Lista filtrable por período | hecho ahora | `app/lista-sin-rotacion.tsx` |
| HU-05 / F3-T6 | `reglas_oferta(dias, descuento)` | hecho ahora | tabla con reglas iniciales 7/15/30, `src/db/reglas.ts` |
| HU-05 / F3-T7 | RP-05: no baja del costo sin advertirlo | hecho ahora | `sugerirOferta`, `MENSAJE_BAJO_COSTO`, confirmación al aplicar; pruebas HU-05 |
| HU-05 / F3-T8 | Precio sugerido y editor de reglas | hecho ahora | `app/sugerencia-oferta.tsx`, `app/reglas-oferta.tsx` |
| HU-06 / F3-T11 | `bajas(lote_id, cantidad, motivo)` | hecho ahora | tabla `bajas`, `registrarBaja` en `src/db/lotes.ts` |
| HU-06 / F3-T12 | RP-06: una venta anterior a la alerta no cuenta | hecho ahora | `reportePerdidas`, `alertaDesde`; pruebas HU-06 |
| HU-06 / F3-T13 | Reporte con exportación CSV | hecho ahora | `app/reporte-perdidas-evitadas.tsx`, `filasCsv` (BOM y `;`) |
| F2-T4/9/14, F3-T4/9/14 | Mensajes en español, vacíos y errores | hecho ahora | `Aviso`, `Cargando`, diálogos propios en todas las pantallas |
| F2-T5/10/15, F3-T5/10/15 | Verificación manual en un teléfono | imposible sin teléfono | Verificado en la web con capturas `docs/capturas/` |
| ESTADO | Venta de varios productos | hecho ahora | `app/vender.tsx`, `registrarVenta` en transacción |
| ESTADO | Cierre diario | hecho ahora | `app/cierre-diario.tsx`, `cerrarDia`, `diferenciaCierre` |
| ESTADO | Productos sin movimiento | hecho ahora | `app/lista-sin-rotacion.tsx` |
| SPEC 2 / F4-T2 | Respaldo y restauración | hecho ahora | `app/respaldo.tsx`, `src/lib/respaldo.ts` |
| F4-T1 | Datos de ejemplo y guía | hecho ahora | `src/db/demo.ts`, `docs/CREDENCIALES.md`, `src/lib/ayuda.ts` |
| F4-T7 | Íconos, nombre, textos y capturas | hecho ahora | `assets/images/marca/*`, `app.json`, `docs/capturas/`, README |
| F4-T3 | Generar el APK | imposible sin teléfono | Sin Gradle ni prebuild por regla del proyecto; `app.json` listo para EAS |
| F4-T4/T5/T6/T8 | Piloto, seguimiento y release | imposible sin teléfono | Requiere clientes reales |
| PLAN Fase 0 | Entrevistas y pantallas de muestra | imposible sin teléfono | Trabajo de campo |
| RB-01 | Obligatorios antes de guardar | hecho ahora | `validarProducto`, `validarLote`, `validarRegla` |
| RB-02 | Montos ≥ 0 en bolivianos | hecho ahora | validaciones y `bs()` en `src/lib/format.ts` |
| RB-03 | Fechas ISO, vista local | hecho ahora | `marcaLocal`, `fechaCorta`, `tituloDia` |
| RB-04 | Confirmar al borrar o anular | hecho ahora | `confirmar` en borrar producto, borrar lote, baja, anular venta, cierre |
| RB-05 | Totales desde movimientos | hecho ahora | stock = suma de lotes; totales de caja y reportes por consulta |
| SPEC 7 | Base vacía, repetidos, permisos, cambio de zona | hecho ahora | cuenta `carla` vacía, `MENSAJE_CODIGO_REPETIDO`, RP-01, `marcaLocal` |
| SPEC 8 | Sin conexión, español, 44 pt, datos borrables | hecho ahora | SQLite local, `min-h-[44px]`, «Borrar datos personales» en Respaldo |
| SPEC 8 | Listas con 1.000 registros | hecho ahora | listas por tandas con «Ver más» (`VerMas`); sin medir en teléfono |
| PRUEBAS | Unitarias de reglas | hecho ahora | 43 pruebas en 8 suites: `npm test` |
| PRUEBAS | Actualizar sin perder datos | hecho ahora | migración v2 conserva el stock como lote |
| PRUEBAS | Denegar permisos en un teléfono | imposible sin teléfono | Alternativas programadas (manual, aviso sin permiso de notificaciones) |
| PANTALLAS | Las 6 pantallas de la propuesta con sus estados | hecho ahora | rutas de la tabla de `docs/PLAN-CRUCEPASS.md` |
| DATOS | Tablas productos, lotes, ventas, movimientos, bajas, cierres, reglas, ajustes | hecho ahora | `src/db/schema.ts` |
| IMAGENES-CODEX | 33 imágenes en turquesa | hecho ahora | `assets/images/*`, registradas en `src/ui/imagenes.ts` |

## Verificación final
- `npx tsc --noEmit`: 0 errores.
- `npx expo lint`: 0 errores (los 8 de la primera pasada se corrigieron).
- `npm test`: 8 suites, 43 pruebas en verde.
- Ningún archivo de `app/` o `src/` pasa de 300 líneas (sin contar pruebas). Sin emojis en el código.

## Revisión final BRIEF7

Recorrido de la exportación web (puerto 8101) con las tres cuentas (Rosa dueña, Diego encargado, Carla vacía), en celular
412×915 y tablet 820×1180, claro y oscuro, comparado con las capturas de CrucePass. Sin errores de consola ni desbordes.

- **Visto bien:** login con cabecera ilustrada, tarjeta, campos con ícono, acceso rápido y redes reales; Inicio con saludo,
  panel del negocio con contadores animados, accesos rápidos y listas; estados vacíos ilustrados (Carla); el encargado no
  entra a reglas de oferta ni a equipo; modo oscuro legible en todas las pantallas; marca turquesa sin colores ajenos.
- **Acciones reales probadas:** alta de producto con primera entrada, edición del nombre, borrado con confirmación y
  exportación CSV del reporte de pérdidas evitadas (descarga `stockscan-perdidas-AAAA-MM.csv`).
- **Corregido:** en tablet el séptimo acceso rápido («Caja») quedaba solo en una segunda fila; ahora los siete caben en una.
- **Corregido:** al guardar un producto con un campo incompleto en la sección de la primera entrada (fuera de la vista) no
  pasaba nada visible; ahora sale un aviso que dice qué revisar.
- **Resultado:** `tsc --noEmit` sin errores y `npm test` 43 de 43.
