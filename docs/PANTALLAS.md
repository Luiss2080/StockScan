# Pantallas — StockScan

## Mapa de navegación
```
app/index.tsx  (Lista principal)
├── app/nuevo.tsx  (Alta)
├── app/detalle/[id].tsx  (Detalle)
├── app/escaneo-codigo-barras.tsx  (HU-01, propuesta)
├── app/lotes-fecha-vencimiento.tsx  (HU-02, propuesta)
├── app/alertas-dias-restantes.tsx  (HU-03, propuesta)
├── app/lista-sin-rotacion.tsx  (HU-04, propuesta)
├── app/sugerencia-oferta.tsx  (HU-05, propuesta)
└── app/reporte-perdidas-evitadas.tsx  (HU-06, propuesta)
```
Las rutas marcadas como propuesta son sugeridas; algunas pueden quedar como sección del detalle.

## Elementos comunes
- Encabezado con título y botón volver.
- Botón principal abajo, visible con el teclado cerrado.
- Estado **cargando**, estado **vacío** con la acción para empezar y estado **error** con «Reintentar».
- Confirmación antes de borrar o anular.

## Pantallas ya programadas

### Lista principal — `app/index.tsx`
- **Objetivo:** Ver registros y abrir uno.
- **Estado vacío:** «Todavía no hay registros».
- **Pendiente:** editar, borrar y buscar.

### Alta — `app/nuevo.tsx`
- **Objetivo:** Cargar un registro nuevo con validación.
- **Estado vacío:** «Todavía no hay registros».
- **Pendiente:** editar, borrar y buscar.

### Detalle — `app/detalle/[id].tsx`
- **Objetivo:** Ver el registro, sus movimientos y el total.
- **Estado vacío:** «Todavía no hay registros».
- **Pendiente:** editar, borrar y buscar.

## Pantallas de la propuesta

### HU-01 Escaneo de código de barras — `app/escaneo-codigo-barras.tsx`

**Qué muestra:** Cámara con lector y alta rápida.

**Objetivo:** registrar sin teclear.

```
┌──────────────────────────────┐
│ ← Escaneo de código de barra │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** escaneo un producto → se abre su ficha o el alta con el código cargado.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intenta de nuevo.» |
| Regla incumplida | «Sin permiso de cámara se puede escribir el código.» |

### HU-02 Lotes con fecha de vencimiento — `app/lotes-fecha-vencimiento.tsx`

**Qué muestra:** Lista de lotes en la ficha.

**Objetivo:** controlar cada ingreso por separado.

```
┌──────────────────────────────┐
│ ← Lotes con fecha de vencimi │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** cargo una entrada con vencimiento → se crea un lote con su cantidad.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intenta de nuevo.» |
| Regla incumplida | «Las ventas descuentan primero del lote que vence antes.» |

### HU-03 Alertas por días restantes — `app/alertas-dias-restantes.tsx`

**Qué muestra:** Alertas por tramo y aviso local.

**Objetivo:** actuar antes de perder mercadería.

```
┌──────────────────────────────┐
│ ← Alertas por días restantes │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** abro Alertas → veo lotes que vencen en 30, 15 y 7 días.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intenta de nuevo.» |
| Regla incumplida | «Un lote sin existencias no alerta.» |

### HU-04 Lista sin rotación — `app/lista-sin-rotacion.tsx`

**Qué muestra:** Lista filtrable por período.

**Objetivo:** detectar plata inmovilizada.

```
┌──────────────────────────────┐
│ ← Lista sin rotación         │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** elijo un período → veo productos sin ventas y su costo.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intenta de nuevo.» |
| Regla incumplida | «Un producto recién cargado no cuenta como sin rotación.» |

### HU-05 Sugerencia de oferta — `app/sugerencia-oferta.tsx`

**Qué muestra:** Precio sugerido y editor de reglas.

**Objetivo:** vender antes del vencimiento.

```
┌──────────────────────────────┐
│ ← Sugerencia de oferta       │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** abro un lote en alerta → se propone un descuento según los días restantes.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intenta de nuevo.» |
| Regla incumplida | «El precio sugerido no baja del costo sin advertirlo.» |

### HU-06 Reporte de pérdidas evitadas — `app/reporte-perdidas-evitadas.tsx`

**Qué muestra:** Reporte con exportación CSV.

**Objetivo:** demostrar que la app paga su costo.

```
┌──────────────────────────────┐
│ ← Reporte de pérdidas evitad │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** abro el reporte mensual → veo lo vendido de lotes en alerta y lo perdido.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intenta de nuevo.» |
| Regla incumplida | «Una venta anterior a la alerta no cuenta.» |

