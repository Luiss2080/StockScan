import type { Config } from './lib/modelo';

// Formularios y consultas propios de esta app.
export const config: Config = {
  uno: "producto",
  resumen: {"etiqueta":"Stock actual","dinero":false,"sql":"SELECT (SELECT COALESCE(SUM(CASE tipo WHEN 'venta' THEN -cantidad ELSE cantidad END),0) FROM movimientos WHERE producto_id = ?) AS v"},
  campos: [{"etiqueta":"Código de barras","tipo":"texto?"},{"etiqueta":"Nombre","tipo":"texto"},{"etiqueta":"Costo (Bs)","tipo":"numero"},{"etiqueta":"Precio de venta (Bs)","tipo":"positivo"},{"etiqueta":"Stock mínimo","tipo":"numero"}],
  insertar: [{"sql":"INSERT INTO productos (codigo, nombre, costo, precio, minimo) VALUES (?, ?, ?, ?, ?)","args":[0,1,2,3,4]}],
  listar: "SELECT p.id, p.nombre AS titulo, 'Stock ' || (SELECT COALESCE(SUM(CASE tipo WHEN 'venta' THEN -cantidad ELSE cantidad END),0) FROM movimientos WHERE producto_id = p.id) || CASE WHEN (SELECT COALESCE(SUM(CASE tipo WHEN 'venta' THEN -cantidad ELSE cantidad END),0) FROM movimientos WHERE producto_id = p.id) <= p.minimo THEN ' · por agotarse' ELSE '' END AS detalle FROM productos p ORDER BY p.nombre",
  secciones: [{"titulo":"Entradas","campos":[{"etiqueta":"Cantidad que entra","tipo":"positivo"}],"insertar":{"sql":"INSERT INTO movimientos (producto_id, tipo, cantidad, fecha) VALUES (?, 'entrada', ?, ?)","args":["id",0,"hoy"]},"listar":"SELECT id, cantidad || ' unidades' AS titulo, fecha || COALESCE(' · Bs ' || precio_unitario,'') AS detalle FROM movimientos WHERE producto_id = ? AND tipo = 'entrada' ORDER BY id DESC"},{"titulo":"Ventas","campos":[{"etiqueta":"Cantidad vendida","tipo":"positivo"}],"insertar":{"sql":"INSERT INTO movimientos (producto_id, tipo, cantidad, precio_unitario, fecha) SELECT id, 'venta', ?, precio, ? FROM productos WHERE id = ?","args":[0,"hoy","id"]},"listar":"SELECT id, cantidad || ' unidades' AS titulo, fecha || COALESCE(' · Bs ' || precio_unitario,'') AS detalle FROM movimientos WHERE producto_id = ? AND tipo = 'venta' ORDER BY id DESC"}],
};
