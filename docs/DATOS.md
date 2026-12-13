# Modelo de datos — StockScan

Base SQLite local (expo-sqlite). La parte 1 describe **las tablas que ya existen en el código**; la parte 2, los **cambios propuestos** para la propuesta.

## Convenciones
- Claves `id INTEGER PRIMARY KEY AUTOINCREMENT`; referencias `<entidad>_id`.
- Fechas como texto ISO 8601. Importes como `REAL`, redondeados a 2 decimales al calcular.
- Las migraciones van en `src/db/schema.ts`: se agrega una al final y **nunca se edita una publicada**.
- Activar `PRAGMA foreign_keys = ON` y usar transacciones cuando se escriben varias tablas.
- Consultas siempre con parámetros, sin concatenar texto del usuario.

## 1. Tablas actuales

### `productos`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| codigo | TEXT | Texto |
| nombre | TEXT | Texto |
| categoria | TEXT | Texto |
| costo | REAL | Importe en Bs, mayor o igual a 0 |
| precio | REAL | Importe en Bs, mayor o igual a 0 |
| stock | INTEGER | Número |
| minimo | INTEGER | Número |
| activo | INTEGER | Número |

### `ventas`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| fecha | TEXT | Fecha en formato ISO 8601 |
| total | REAL | Importe en Bs, mayor o igual a 0 |

### `movimientos`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| producto_id | INTEGER | Referencia a la tabla relacionada |
| tipo | TEXT | Texto |
| cantidad | INTEGER | Número |
| precio_unitario | REAL | Importe en Bs, mayor o igual a 0 |
| venta_id | INTEGER | Referencia a la tabla relacionada |
| fecha | TEXT | Fecha en formato ISO 8601 |

### `cierres`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| fecha | TEXT | Fecha en formato ISO 8601 |
| total | REAL | Importe en Bs, mayor o igual a 0 |
| efectivo | TEXT | Texto |
| diferencia | TEXT | Texto |

## 2. Cambios propuestos

El SQL es una guía. Antes de aplicarlo, comparalo con las tablas actuales: si un concepto ya existe con otro nombre, reutilizalo en lugar de duplicarlo, y definí las referencias y valores por defecto.

### HU-01 Escaneo de código de barras

La tabla `productos` ya tiene los campos necesarios (codigo).

Regla a respetar: Sin permiso de cámara se puede escribir el código.

### HU-02 Lotes con fecha de vencimiento

Tabla nueva `lotes`:

```sql
CREATE TABLE lotes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  producto_id INTEGER,
  vence TEXT,
  cantidad INTEGER
);
```

- `producto_id`: referencia a la tabla relacionada.
- `vence`: fecha en formato iso 8601.
- `cantidad`: número.

Regla a respetar: Las ventas descuentan primero del lote que vence antes.

### HU-03 Alertas por días restantes

Tabla nueva `ajustes`:

```sql
CREATE TABLE ajustes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  dias_alerta INTEGER
);
```

- `dias_alerta`: número.

Regla a respetar: Un lote sin existencias no alerta.

### HU-04 Lista sin rotación

No agrega tablas: se resuelve con una consulta sobre ventas.

### HU-05 Sugerencia de oferta

Tabla nueva `reglas_oferta`:

```sql
CREATE TABLE reglas_oferta (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  dias INTEGER,
  descuento REAL
);
```

- `dias`: número.
- `descuento`: número.

Regla a respetar: El precio sugerido no baja del costo sin advertirlo.

### HU-06 Reporte de pérdidas evitadas

Tabla nueva `bajas`:

```sql
CREATE TABLE bajas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  lote_id INTEGER,
  cantidad INTEGER,
  motivo TEXT
);
```

- `lote_id`: referencia a la tabla relacionada.
- `cantidad`: número.
- `motivo`: texto.

Regla a respetar: Una venta anterior a la alerta no cuenta.

## 3. Integridad y validaciones
- RP-01: Sin permiso de cámara se puede escribir el código. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-02: Las ventas descuentan primero del lote que vence antes. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-03: Un lote sin existencias no alerta. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-04: Un producto recién cargado no cuenta como sin rotación. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-05: El precio sugerido no baja del costo sin advertirlo. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-06: Una venta anterior a la alerta no cuenta. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.

## 4. Índices recomendados
- Un índice por cada columna `_id` usada en listados.
- Un índice por las fechas que se filtran.

## 5. Respaldo y privacidad
- Exportar todas las tablas a un archivo con fecha y permitir restaurarlo en una instalación limpia.
- No guardar datos que ninguna pantalla use.
- Borrar un registro borra también sus fotos y archivos.
