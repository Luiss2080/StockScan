// Cada elemento es una migración. Para cambiar el esquema, agrega uno nuevo al final.
export const MIGRACIONES: string[] = [
  `CREATE TABLE productos (id INTEGER PRIMARY KEY AUTOINCREMENT, codigo TEXT UNIQUE, nombre TEXT NOT NULL, categoria TEXT, costo REAL NOT NULL DEFAULT 0, precio REAL NOT NULL, stock REAL NOT NULL DEFAULT 0, minimo REAL NOT NULL DEFAULT 0, activo INTEGER NOT NULL DEFAULT 1);
CREATE TABLE ventas (id INTEGER PRIMARY KEY AUTOINCREMENT, fecha TEXT NOT NULL, total REAL NOT NULL);
CREATE TABLE movimientos (id INTEGER PRIMARY KEY AUTOINCREMENT, producto_id INTEGER NOT NULL REFERENCES productos(id) ON DELETE CASCADE, tipo TEXT NOT NULL, cantidad REAL NOT NULL, precio_unitario REAL, venta_id INTEGER REFERENCES ventas(id), fecha TEXT NOT NULL);
CREATE TABLE cierres (id INTEGER PRIMARY KEY AUTOINCREMENT, fecha TEXT NOT NULL UNIQUE, total REAL NOT NULL, efectivo REAL NOT NULL, diferencia REAL NOT NULL DEFAULT 0);`,
];

export const TABLAS = ['productos', 'ventas', 'movimientos', 'cierres'] as const;
