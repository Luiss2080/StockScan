# Backlog de issues — StockScan

> Lista para pasar a GitHub Issues. Se crea de una vez con [crear-issues.sh](crear-issues.sh).

## 1. Milestones

| Milestone | Días | Tareas | Horas |
|---|---|---|---|
| Fase 1 — Completar la base | 4 | 7 | 24 |
| Fase 2 — Núcleo de la propuesta | 9 | 15 | 55.5 |
| Fase 3 — Diferenciador | 7 | 15 | 41.5 |
| Fase 4 — Piloto y lanzamiento | 12 | 8 | 72 |

Total: **45 tareas**, ~193 horas.

## 2. Etiquetas

| Etiqueta | Uso |
|---|---|
| ui | Pantallas y componentes |
| datos | Tablas, consultas y migraciones |
| lógica | Reglas y cálculos |
| pruebas | Pruebas automáticas y manuales |
| integración | Servidor, cámara, PDF, compartir |
| tarea | Otras tareas |
| bug | Errores |
| mejora | Ideas para 1.1 |

## 3. Issues

### Fase 1 — Completar la base

| ID | Título | Historia | Etiqueta | Prioridad | Horas |
|---|---|---|---|---|---|
| `F1-T1` | Instalar dependencias (npm install) y abrir la app en Expo Go | — | tarea | Alta | 1 |
| `F1-T2` | Probar alta, lista y detalle en modo avión y anotar fallas | — | pruebas | Alta | 2 |
| `F1-T3` | Revisar que la base se cree y migre sola en una instalación limpia | — | datos | Alta | 3 |
| `F1-T4` | Editar registros reutilizando el formulario, con validación | — | ui | Alta | 7 |
| `F1-T5` | Borrar registros con confirmación y borrado de sus datos relacionados | — | datos | Alta | 5 |
| `F1-T6` | Pruebas de las funciones de edición y borrado | — | pruebas | Media | 4 |
| `F1-T7` | Actualizar ESTADO.md y CHANGELOG | — | tarea | Baja | 2 |

### Fase 2 — Núcleo de la propuesta

| ID | Título | Historia | Etiqueta | Prioridad | Horas |
|---|---|---|---|---|---|
| `F2-T1` | Escaneo de código de barras: datos (productos(codigo unico)) con migración y consultas | HU-01 | datos | Alta | 3.5 |
| `F2-T2` | Escaneo de código de barras: reglas en src/lib/ con pruebas, incluido el caso «Sin permiso de cámara se puede escribir el código» | HU-01 | lógica | Alta | 4.5 |
| `F2-T3` | Escaneo de código de barras: pantalla (Cámara con lector y alta rápida) | HU-01 | ui | Alta | 6.5 |
| `F2-T4` | Escaneo de código de barras: estados vacíos, carga y errores con mensajes en español | HU-01 | ui | Media | 2 |
| `F2-T5` | Escaneo de código de barras: verificación manual de HU-01 en un teléfono y CHANGELOG | HU-01 | pruebas | Media | 2 |
| `F2-T6` | Lotes con fecha de vencimiento: datos (lotes(producto_id, vence, cantidad)) con migración y consultas | HU-02 | datos | Alta | 3.5 |
| `F2-T7` | Lotes con fecha de vencimiento: reglas en src/lib/ con pruebas, incluido el caso «Las ventas descuentan primero del lote que vence antes» | HU-02 | lógica | Alta | 4.5 |
| `F2-T8` | Lotes con fecha de vencimiento: pantalla (Lista de lotes en la ficha) | HU-02 | ui | Alta | 6.5 |
| `F2-T9` | Lotes con fecha de vencimiento: estados vacíos, carga y errores con mensajes en español | HU-02 | ui | Media | 2 |
| `F2-T10` | Lotes con fecha de vencimiento: verificación manual de HU-02 en un teléfono y CHANGELOG | HU-02 | pruebas | Media | 2 |
| `F2-T11` | Alertas por días restantes: datos (ajustes(dias_alerta)) con migración y consultas | HU-03 | datos | Alta | 3.5 |
| `F2-T12` | Alertas por días restantes: reglas en src/lib/ con pruebas, incluido el caso «Un lote sin existencias no alerta» | HU-03 | lógica | Alta | 4.5 |
| `F2-T13` | Alertas por días restantes: pantalla (Alertas por tramo y aviso local) | HU-03 | ui | Alta | 6.5 |
| `F2-T14` | Alertas por días restantes: estados vacíos, carga y errores con mensajes en español | HU-03 | ui | Media | 2 |
| `F2-T15` | Alertas por días restantes: verificación manual de HU-03 en un teléfono y CHANGELOG | HU-03 | pruebas | Media | 2 |

### Fase 3 — Diferenciador

| ID | Título | Historia | Etiqueta | Prioridad | Horas |
|---|---|---|---|---|---|
| `F3-T1` | Lista sin rotación: datos (consulta sobre ventas) con migración y consultas | HU-04 | datos | Alta | 2.5 |
| `F3-T2` | Lista sin rotación: reglas en src/lib/ con pruebas, incluido el caso «Un producto recién cargado no cuenta como sin rotación» | HU-04 | lógica | Alta | 3 |
| `F3-T3` | Lista sin rotación: pantalla (Lista filtrable por período) | HU-04 | ui | Alta | 4 |
| `F3-T4` | Lista sin rotación: estados vacíos, carga y errores con mensajes en español | HU-04 | ui | Media | 1 |
| `F3-T5` | Lista sin rotación: verificación manual de HU-04 en un teléfono y CHANGELOG | HU-04 | pruebas | Media | 1 |
| `F3-T6` | Sugerencia de oferta: datos (reglas_oferta(dias, descuento)) con migración y consultas | HU-05 | datos | Alta | 2.5 |
| `F3-T7` | Sugerencia de oferta: reglas en src/lib/ con pruebas, incluido el caso «El precio sugerido no baja del costo sin advertirlo» | HU-05 | lógica | Alta | 3 |
| `F3-T8` | Sugerencia de oferta: pantalla (Precio sugerido y editor de reglas) | HU-05 | ui | Alta | 4 |
| `F3-T9` | Sugerencia de oferta: estados vacíos, carga y errores con mensajes en español | HU-05 | ui | Media | 1 |
| `F3-T10` | Sugerencia de oferta: verificación manual de HU-05 en un teléfono y CHANGELOG | HU-05 | pruebas | Media | 1 |
| `F3-T11` | Reporte de pérdidas evitadas: datos (bajas(lote_id, cantidad, motivo)) con migración y consultas | HU-06 | datos | Alta | 3.5 |
| `F3-T12` | Reporte de pérdidas evitadas: reglas en src/lib/ con pruebas, incluido el caso «Una venta anterior a la alerta no cuenta» | HU-06 | lógica | Alta | 4.5 |
| `F3-T13` | Reporte de pérdidas evitadas: pantalla (Reporte con exportación CSV) | HU-06 | ui | Alta | 6.5 |
| `F3-T14` | Reporte de pérdidas evitadas: estados vacíos, carga y errores con mensajes en español | HU-06 | ui | Media | 2 |
| `F3-T15` | Reporte de pérdidas evitadas: verificación manual de HU-06 en un teléfono y CHANGELOG | HU-06 | pruebas | Media | 2 |

### Fase 4 — Piloto y lanzamiento

| ID | Título | Historia | Etiqueta | Prioridad | Horas |
|---|---|---|---|---|---|
| `F4-T1` | Preparar datos de ejemplo y guía de uso de una página | — | tarea | Media | 4 |
| `F4-T2` | Respaldo y restauración de la base antes de entregar la app a un cliente | — | datos | Alta | 8 |
| `F4-T3` | Generar el APK (configurar EAS o compilación local) | — | tarea | Alta | 6 |
| `F4-T4` | Instalar en 1 a 3 clientes piloto y explicar el uso | — | tarea | Alta | 8 |
| `F4-T5` | Seguimiento semanal durante dos semanas y registro de problemas | — | pruebas | Alta | 20 |
| `F4-T6` | Corregir los errores del piloto | — | tarea | Alta | 18 |
| `F4-T7` | Íconos, nombre, textos y capturas para el README | — | ui | Media | 5 |
| `F4-T8` | Publicar el release v1.0.0 y anotar precio acordado | — | tarea | Alta | 3 |

## 4. Trazabilidad

| Historia | Función | Tareas |
|---|---|---|
| HU-01 | Escaneo de código de barras | F2-T1, F2-T2, F2-T3, F2-T4, F2-T5 |
| HU-02 | Lotes con fecha de vencimiento | F2-T6, F2-T7, F2-T8, F2-T9, F2-T10 |
| HU-03 | Alertas por días restantes | F2-T11, F2-T12, F2-T13, F2-T14, F2-T15 |
| HU-04 | Lista sin rotación | F3-T1, F3-T2, F3-T3, F3-T4, F3-T5 |
| HU-05 | Sugerencia de oferta | F3-T6, F3-T7, F3-T8, F3-T9, F3-T10 |
| HU-06 | Reporte de pérdidas evitadas | F3-T11, F3-T12, F3-T13, F3-T14, F3-T15 |
