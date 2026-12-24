# Plan de StockScan con la fórmula CrucePass

Lista de pantallas y funciones construidas. La base (sesión, tema, componentes, diálogos propios, bienvenida, login con
acceso rápido de prueba y redes) sigue la fórmula de CrucePass/AccesoQR, con la marca turquesa `#14B8A6` / `#0F766E`.

## Pantallas

| Ruta | Pantalla | Quién | Funciones |
|---|---|---|---|
| `/login` | Iniciar sesión | Todos | Cabecera ilustrada, acceso rápido de prueba, «Síguenos en redes», intentos limitados |
| `/registro` | Crear negocio | Todos | Nombre del negocio, dueño, usuario y contraseña |
| `/bienvenida` | Bienvenida | Todos | 3 pasos: escanear, lotes, ofertas; «Saltar» |
| `/` | Inicio | Todos | Panel del negocio (valor del stock, alertas, ventas de hoy), accesos, vencen pronto, actividad |
| `/productos` | Productos | Todos | Buscador, filtros, categorías, orden, grilla en tablet, ver más |
| `/nuevo` | Alta y edición | Dueño (alta también encargado) | Código escaneado o interno, categoría, costo, precio (aviso bajo costo), mínimo, primera entrada |
| `/detalle/[id]` | Ficha | Todos | Stock, lotes FEFO con «Sale primero», entrada, baja, oferta, borrar lote, movimientos, favorito |
| `/escaneo-codigo-barras` | Escáner | Todos | Cámara con linterna, sonido y vibración; manual en web o sin permiso; ficha o alta; modo venta y alta |
| `/vender` | Nueva venta | Todos | Carrito con escáner o búsqueda, precio por lote (oferta), lectura continua, cobro |
| `/lotes-fecha-vencimiento` | Lotes | Todos | Estados: con stock, por vencer, vencidos, agotados; acciones por lote |
| `/alertas-dias-restantes` | Alertas | Todos | Tramos 7/15/30 y vencidos, mercadería en riesgo, recordatorio diario local |
| `/lista-sin-rotacion` | Sin rotación | Todos | Períodos 15/30/60/90, costo inmovilizado, ranking |
| `/sugerencia-oferta` | Ofertas | Todos (aplica el dueño) | Lista de lotes en alerta o un lote: descuento sugerido, aviso bajo costo, aplicar o quitar |
| `/reglas-oferta` | Alertas y ofertas | Dueño | Ventana de alerta (15/30/45/60) y reglas de descuento |
| `/reporte-perdidas-evitadas` | Reporte | Dueño | Mes, evitado frente a perdido, bajas por motivo, lotes rescatados, CSV |
| `/historial` | Historial | Todos | Entradas, ventas y bajas por día, filtros y buscador |
| `/cierre-diario` | Cierre de caja | Todos | Vendido hoy, efectivo contado, diferencia, anular ventas, cierres anteriores |
| `/estadisticas` | Estadísticas | Todos | Ventas por día, por categoría, más vendidos, ganancia |
| `/avisos` | Avisos | Todos | Por vencer, vencidos, stock y caja; leídos y no leídos |
| `/ajustes` | Cuenta | Todos | Perfil, negocio, equipo, respaldo, preferencias, ayuda |
| `/usuarios` | Equipo | Dueño | Encargados con turno |
| `/respaldo` | Respaldo | Dueño | Guardar y restaurar el inventario; borrar datos personales |
| `/preferencias` | Preferencias | Todos | Tema claro/oscuro/sistema, tamaño de letra, sonido, vibración, lectura continua |
| `/ayuda`, `/reclamos`, `/acerca` | Soporte | Todos | Preguntas por tema, reclamos con estado, información de la app |

## Reglas (src/lib, con pruebas)
RP-01 a RP-06 del SPEC, validación GS1 de códigos, CSV con `;`, cierre de caja y formularios: ver
`src/lib/inventario.ts`, `src/lib/codigos.ts`, `src/lib/producto.ts` y sus pruebas.
