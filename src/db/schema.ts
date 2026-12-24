// Cada elemento es una migración. Para cambiar el esquema, agrega uno nuevo al final;
// nunca edites uno ya publicado.
export const MIGRACIONES: string[] = [
  `CREATE TABLE productos (id INTEGER PRIMARY KEY AUTOINCREMENT, codigo TEXT UNIQUE, nombre TEXT NOT NULL, categoria TEXT, costo REAL NOT NULL DEFAULT 0, precio REAL NOT NULL, stock REAL NOT NULL DEFAULT 0, minimo REAL NOT NULL DEFAULT 0, activo INTEGER NOT NULL DEFAULT 1);
CREATE TABLE ventas (id INTEGER PRIMARY KEY AUTOINCREMENT, fecha TEXT NOT NULL, total REAL NOT NULL);
CREATE TABLE movimientos (id INTEGER PRIMARY KEY AUTOINCREMENT, producto_id INTEGER NOT NULL REFERENCES productos(id) ON DELETE CASCADE, tipo TEXT NOT NULL, cantidad REAL NOT NULL, precio_unitario REAL, venta_id INTEGER REFERENCES ventas(id), fecha TEXT NOT NULL);
CREATE TABLE cierres (id INTEGER PRIMARY KEY AUTOINCREMENT, fecha TEXT NOT NULL UNIQUE, total REAL NOT NULL, efectivo REAL NOT NULL, diferencia REAL NOT NULL DEFAULT 0);`,
  // v2: lotes con vencimiento (HU-02), bajas (HU-06), reglas de oferta (HU-05), ajustes (HU-03: días de alerta),
  // fecha de alta del producto (RP-04), favoritos, quién registró cada movimiento, avisos y reclamos.
  // El stock de la versión base (suma de movimientos) pasa a un lote sin vencimiento por producto.
  `ALTER TABLE productos ADD COLUMN creado_en TEXT;
ALTER TABLE productos ADD COLUMN favorito INTEGER NOT NULL DEFAULT 0;
ALTER TABLE productos ADD COLUMN actualizado_en TEXT;
UPDATE productos SET creado_en = date('now') WHERE creado_en IS NULL;
ALTER TABLE ventas ADD COLUMN registrado_por TEXT;
ALTER TABLE movimientos ADD COLUMN lote_id INTEGER;
ALTER TABLE movimientos ADD COLUMN costo_unitario REAL;
ALTER TABLE movimientos ADD COLUMN registrado_por TEXT;
ALTER TABLE movimientos ADD COLUMN nota TEXT;
ALTER TABLE cierres ADD COLUMN ventas INTEGER NOT NULL DEFAULT 0;
ALTER TABLE cierres ADD COLUMN nota TEXT;
ALTER TABLE cierres ADD COLUMN registrado_por TEXT;
CREATE TABLE IF NOT EXISTS lotes (id INTEGER PRIMARY KEY AUTOINCREMENT, producto_id INTEGER NOT NULL REFERENCES productos(id) ON DELETE CASCADE, vence TEXT, cantidad REAL NOT NULL CHECK (cantidad >= 0), cantidad_inicial REAL NOT NULL, costo REAL NOT NULL DEFAULT 0, ingreso TEXT NOT NULL, precio_oferta REAL, oferta_desde TEXT, nota TEXT);
CREATE TABLE IF NOT EXISTS bajas (id INTEGER PRIMARY KEY AUTOINCREMENT, lote_id INTEGER REFERENCES lotes(id) ON DELETE SET NULL, producto_id INTEGER NOT NULL REFERENCES productos(id) ON DELETE CASCADE, cantidad REAL NOT NULL CHECK (cantidad > 0), motivo TEXT NOT NULL, costo REAL NOT NULL DEFAULT 0, fecha TEXT NOT NULL, registrado_por TEXT);
CREATE TABLE IF NOT EXISTS reglas_oferta (id INTEGER PRIMARY KEY AUTOINCREMENT, dias INTEGER NOT NULL UNIQUE CHECK (dias > 0), descuento REAL NOT NULL CHECK (descuento >= 0 AND descuento <= 90));
CREATE TABLE IF NOT EXISTS ajustes (clave TEXT PRIMARY KEY, valor TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS avisos_leidos (clave TEXT PRIMARY KEY, leido_en TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS reclamos (id INTEGER PRIMARY KEY AUTOINCREMENT, tema TEXT NOT NULL, detalle TEXT NOT NULL, estado TEXT NOT NULL DEFAULT 'abierto', creado_en TEXT NOT NULL, actualizado_en TEXT NOT NULL, nota TEXT);
INSERT OR IGNORE INTO reglas_oferta (dias, descuento) VALUES (7, 30), (15, 20), (30, 10);
INSERT OR IGNORE INTO ajustes (clave, valor) VALUES ('dias_alerta', '30');
INSERT INTO lotes (producto_id, vence, cantidad, cantidad_inicial, costo, ingreso) SELECT s.id, NULL, s.total, s.total, s.costo, date('now') FROM (SELECT p.id, p.costo, COALESCE(SUM(CASE m.tipo WHEN 'venta' THEN -m.cantidad ELSE m.cantidad END), 0) AS total FROM productos p LEFT JOIN movimientos m ON m.producto_id = p.id GROUP BY p.id) s WHERE s.total > 0 AND NOT EXISTS (SELECT 1 FROM lotes l WHERE l.producto_id = s.id);
CREATE INDEX IF NOT EXISTS idx_lotes_producto ON lotes (producto_id, vence);
CREATE INDEX IF NOT EXISTS idx_lotes_vence ON lotes (vence);
CREATE INDEX IF NOT EXISTS idx_movimientos_producto ON movimientos (producto_id, fecha);
CREATE INDEX IF NOT EXISTS idx_movimientos_fecha ON movimientos (fecha, tipo);
CREATE INDEX IF NOT EXISTS idx_movimientos_venta ON movimientos (venta_id);
CREATE INDEX IF NOT EXISTS idx_ventas_fecha ON ventas (fecha);
CREATE INDEX IF NOT EXISTS idx_bajas_fecha ON bajas (fecha);
CREATE INDEX IF NOT EXISTS idx_productos_nombre ON productos (nombre COLLATE NOCASE);`,
];

/** Tablas de datos de un negocio, en orden de inserción (respaldo y restauración). */
export const TABLAS = ['productos', 'lotes', 'ventas', 'movimientos', 'bajas', 'cierres', 'reglas_oferta', 'ajustes', 'avisos_leidos', 'reclamos'] as const;

/** Base de cuentas: usuarios con rol y la sesión recordada. */
export const MIGRACIONES_CUENTAS: string[] = [
  `CREATE TABLE IF NOT EXISTS usuarios (id INTEGER PRIMARY KEY AUTOINCREMENT, usuario TEXT NOT NULL UNIQUE COLLATE NOCASE, nombre TEXT NOT NULL, rol TEXT NOT NULL, organizacion TEXT NOT NULL, sal TEXT NOT NULL, clave_hash TEXT NOT NULL, activo INTEGER NOT NULL DEFAULT 1, creado_en TEXT NOT NULL, avatar TEXT, turno TEXT);
CREATE TABLE IF NOT EXISTS sesion (clave TEXT PRIMARY KEY, valor TEXT NOT NULL);`,
];
