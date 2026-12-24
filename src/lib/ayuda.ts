/** Preguntas frecuentes de la ayuda, agrupadas por tema. */
export type Pregunta = { pregunta: string; respuesta: string };
export type TemaAyuda = { clave: string; titulo: string; icono: 'barcode' | 'layers' | 'alarm' | 'pricetag' | 'stats-chart' | 'people'; preguntas: Pregunta[] };

export const AYUDA: TemaAyuda[] = [
  {
    clave: 'escaner',
    titulo: 'Escanear productos',
    icono: 'barcode',
    preguntas: [
      { pregunta: '¿Necesito internet para escanear?', respuesta: 'No. Todo el inventario está en el teléfono: el escáner busca el código en la base local y abre la ficha del producto, o el alta con el código ya cargado si todavía no existe.' },
      { pregunta: '¿Y si no di permiso a la cámara?', respuesta: 'Toca «Escribir código» y escribe los números que están debajo de las barras. Funciona igual. En el navegador siempre se usa la entrada manual.' },
      { pregunta: '¿Qué hago con un producto sin código impreso?', respuesta: 'En el alta toca «Generar código interno»: la app crea un código propio (empieza con 200) que puedes escribir en una etiqueta.' },
      { pregunta: '¿Por qué me dice que el último dígito no coincide?', respuesta: 'Los códigos de 8, 12 y 13 números tienen un dígito de control. Si no coincide, casi siempre hay un número mal escrito: revísalo antes de guardar.' },
    ],
  },
  {
    clave: 'lotes',
    titulo: 'Lotes y vencimientos',
    icono: 'layers',
    preguntas: [
      { pregunta: '¿Qué es un lote?', respuesta: 'Cada entrada de mercadería con su cantidad, su costo y su fecha de vencimiento. Así controlas cada ingreso por separado aunque sea el mismo producto.' },
      { pregunta: '¿De qué lote se descuenta una venta?', respuesta: 'Siempre del que vence antes. Si ese lote no alcanza, el resto sale del siguiente. Los lotes vencidos no se venden: se dan de baja.' },
      { pregunta: '¿Cómo doy de baja mercadería vencida o dañada?', respuesta: 'Abre el lote desde la ficha del producto o desde Alertas y toca «Dar de baja». Elige el motivo; el costo cuenta como pérdida en el reporte del mes.' },
    ],
  },
  {
    clave: 'alertas',
    titulo: 'Alertas',
    icono: 'alarm',
    preguntas: [
      { pregunta: '¿Cuándo aparece un lote en Alertas?', respuesta: 'Cuando le quedan 30 días o menos (puedes cambiar la ventana en Alertas y ofertas). Se agrupan en tramos de 30, 15 y 7 días, más los vencidos.' },
      { pregunta: '¿Por qué un lote vacío no aparece?', respuesta: 'Un lote sin existencias no alerta: no hay nada que vender ni que perder.' },
      { pregunta: '¿La app me avisa sola?', respuesta: 'En el teléfono puedes activar el aviso local diario en Alertas: un recordatorio a la hora que elijas con los lotes por vencer. En la campana del inicio también ves los avisos.' },
    ],
  },
  {
    clave: 'ofertas',
    titulo: 'Ofertas y sin rotación',
    icono: 'pricetag',
    preguntas: [
      { pregunta: '¿Cómo se calcula el descuento sugerido?', respuesta: 'Con las reglas de oferta: por ejemplo, 10 % a 30 días, 20 % a 15 días y 30 % a 7 días. El dueño puede cambiarlas.' },
      { pregunta: '¿Y si el precio con descuento queda debajo del costo?', respuesta: 'La app lo advierte en rojo y te pide confirmar. Puedes ajustar el precio a mano antes de aplicarlo.' },
      { pregunta: '¿Qué es un producto sin rotación?', respuesta: 'Uno con existencias que no se vendió en el período que elijas. Un producto recién cargado no cuenta: todavía no tuvo tiempo de venderse.' },
    ],
  },
  {
    clave: 'reporte',
    titulo: 'Reporte y caja',
    icono: 'stats-chart',
    preguntas: [
      { pregunta: '¿Qué es la pérdida evitada?', respuesta: 'El costo de la mercadería que vendiste cuando ya estaba en alerta: si no se vendía, se iba a perder. Una venta anterior a la alerta no cuenta.' },
      { pregunta: '¿Cómo exporto el reporte?', respuesta: 'En el reporte toca «Exportar CSV». En el teléfono se comparte el archivo; en el navegador se descarga. Se abre en cualquier planilla.' },
      { pregunta: '¿Para qué sirve el cierre diario?', respuesta: 'Al final del día cuentas el efectivo y la app lo compara con lo vendido. Queda guardada la diferencia, y las ventas de un día cerrado ya no se pueden anular.' },
    ],
  },
  {
    clave: 'equipo',
    titulo: 'Equipo y respaldo',
    icono: 'people',
    preguntas: [
      { pregunta: '¿Qué puede hacer el encargado?', respuesta: 'Escanear, vender, cargar entradas, dar de baja, dar de alta productos y cerrar la caja. Editar o borrar productos, las reglas de oferta, el reporte, el equipo y el respaldo son del dueño.' },
      { pregunta: '¿Qué pasa si pierdo el teléfono?', respuesta: 'Haz un respaldo seguido desde Cuenta → Respaldo de datos y guárdalo fuera del teléfono. En otro teléfono, crea tu cuenta y restáuralo.' },
    ],
  },
];

export function buscarAyuda(texto: string, temas: TemaAyuda[] = AYUDA): TemaAyuda[] {
  const limpio = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const q = limpio(texto.trim());
  if (!q) return temas;
  return temas.map((t) => ({ ...t, preguntas: t.preguntas.filter((p) => limpio(p.pregunta + ' ' + p.respuesta).includes(q)) })).filter((t) => t.preguntas.length);
}
