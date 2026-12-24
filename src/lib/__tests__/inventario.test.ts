import { conControl, filasCsv, validarCodigo } from '../codigos';
import { debeAlertar, diferenciaCierre, planificarVenta, reportePerdidas, sinRotacion, sugerirOferta, tramoAlerta, validarRegla } from '../inventario';
import { validarLote, validarProducto } from '../producto';

const HOY = '2026-12-24';
const REGLAS = [
  { dias: 30, descuento: 10 },
  { dias: 7, descuento: 30 },
  { dias: 15, descuento: 20 },
];

describe('HU-01 códigos de barras (RP-01)', () => {
  it('acepta un EAN-13 con su dígito de control y rechaza uno mal escrito', () => {
    const bueno = conControl('779000100001');
    expect(validarCodigo(bueno)).toBeNull();
    expect(validarCodigo(bueno.slice(0, -1) + ((Number(bueno.slice(-1)) + 1) % 10))).toMatch(/último dígito/);
  });
  it('se puede escribir un código interno o con espacios', () => {
    expect(validarCodigo(' ABC 123 ')).toBeNull();
    expect(validarCodigo('')).toMatch(/Escribe/);
  });
});

describe('HU-02 lotes y venta por vencimiento (RP-02)', () => {
  const lotes = [
    { id: 1, vence: '2027-03-01', cantidad: 5, ingreso: '2026-12-01' },
    { id: 2, vence: '2027-01-10', cantidad: 3, ingreso: '2026-12-10', precio_oferta: 7 },
    { id: 3, vence: null, cantidad: 10, ingreso: '2026-11-01' },
    { id: 4, vence: '2026-12-20', cantidad: 4, ingreso: '2026-11-01' },
  ];
  it('descuenta primero del lote que vence antes y salta los vencidos', () => {
    const r = planificarVenta(lotes, 6, 10, HOY);
    expect(r.asignaciones).toEqual([
      { lote_id: 2, cantidad: 3, precio: 7 },
      { lote_id: 1, cantidad: 3, precio: 10 },
    ]);
    expect(r.disponible).toBe(18);
  });
  it('avisa lo que falta si no alcanza', () => {
    expect(planificarVenta(lotes, 20, 10, HOY).faltante).toBe(2);
  });
  it('valida la entrada: cantidad entera y vencimiento futuro', () => {
    expect(validarLote({ cantidad: '0', vence: '2027-01-01', costo: '5', sinVencimiento: false }, HOY).ok).toBe(false);
    const vencido = validarLote({ cantidad: '5', vence: '2026-12-01', costo: '5', sinVencimiento: false }, HOY);
    expect(vencido.ok || vencido.errores.vence).toMatch(/vencido/);
    expect(validarLote({ cantidad: '5', vence: '', costo: '5', sinVencimiento: true }, HOY).ok).toBe(true);
  });
});

describe('HU-03 alertas por días restantes (RP-03)', () => {
  it('agrupa en tramos de 7, 15 y 30 días', () => {
    expect(tramoAlerta(3)).toBe(7);
    expect(tramoAlerta(12)).toBe(15);
    expect(tramoAlerta(30)).toBe(30);
    expect(tramoAlerta(31)).toBeNull();
    expect(tramoAlerta(-1)).toBe('vencido');
  });
  it('un lote sin existencias no alerta', () => {
    expect(debeAlertar({ vence: '2026-12-28', cantidad: 4 }, HOY)).toBe(true);
    expect(debeAlertar({ vence: '2026-12-28', cantidad: 0 }, HOY)).toBe(false);
  });
});

describe('HU-04 sin rotación (RP-04)', () => {
  const productos = [
    { id: 1, nombre: 'Viejo sin ventas', creado_en: '2026-09-01', stock: 4, costo: 10, ultimaVenta: null },
    { id: 2, nombre: 'Recién cargado', creado_en: '2026-12-20', stock: 9, costo: 3, ultimaVenta: null },
    { id: 3, nombre: 'Se vende', creado_en: '2026-09-01', stock: 9, costo: 3, ultimaVenta: '2026-12-22T10:00:00Z' },
    { id: 4, nombre: 'Sin stock', creado_en: '2026-09-01', stock: 0, costo: 3, ultimaVenta: null },
  ];
  it('lista los que no se vendieron, con su costo inmovilizado, sin contar los recién cargados', () => {
    const r = sinRotacion(productos, 30, HOY);
    expect(r.map((p) => p.id)).toEqual([1]);
    expect(r[0].inmovilizado).toBe(40);
  });
});

describe('HU-05 sugerencia de oferta (RP-05)', () => {
  it('propone el descuento del tramo que corresponde', () => {
    expect(sugerirOferta({ precio: 10, costo: 5, dias: 5, reglas: REGLAS })).toMatchObject({ descuento: 30, precioSugerido: 7, bajoCosto: false });
    expect(sugerirOferta({ precio: 10, costo: 5, dias: 20, reglas: REGLAS }).descuento).toBe(10);
    expect(sugerirOferta({ precio: 10, costo: 5, dias: 60, reglas: REGLAS }).descuento).toBe(0);
  });
  it('advierte cuando el precio sugerido baja del costo', () => {
    expect(sugerirOferta({ precio: 10, costo: 8, dias: 3, reglas: REGLAS })).toMatchObject({ precioSugerido: 7, bajoCosto: true, margen: -1 });
  });
  it('valida el editor de reglas', () => {
    expect(validarRegla({ dias: '7', descuento: '40' }, REGLAS).dias).toMatch(/Ya hay/);
    expect(validarRegla({ dias: '10', descuento: '95' }, REGLAS).descuento).toBeDefined();
    expect(validarRegla({ dias: '10', descuento: '25' }, REGLAS)).toEqual({});
  });
});

describe('HU-06 pérdidas evitadas (RP-06)', () => {
  it('cuenta solo las ventas hechas con el lote ya en alerta, y suma las bajas', () => {
    const r = reportePerdidas({
      mes: '2026-12',
      diasAlerta: 30,
      ventas: [
        { fecha: '2026-12-20T10:00:00Z', cantidad: 2, precio: 7, costo: 5, vence: '2027-01-05' },
        { fecha: '2026-12-02T10:00:00Z', cantidad: 3, precio: 10, costo: 5, vence: '2027-02-28' },
        { fecha: '2026-12-02T10:00:00Z', cantidad: 3, precio: 10, costo: 5, vence: null },
      ],
      bajas: [{ fecha: '2026-12-15T09:00:00Z', cantidad: 4, costo: 2.5, motivo: 'vencido' }],
    });
    expect(r).toMatchObject({ vendidoEnAlerta: 14, perdidaEvitada: 10, perdido: 10, ventasAnteriores: 1, porMotivo: { vencido: 10 } });
  });
});

describe('formularios, caja y CSV', () => {
  it('valida el producto y limpia el código', () => {
    const r = validarProducto({ codigo: '1234 5678', nombre: '  Leche  ', categoria: 'lacteos', costo: '6,2', precio: '8', minimo: '' });
    expect(r.ok).toBe(false);
    const ok = validarProducto({ codigo: conControl('779000100001'), nombre: '  Leche  1 L ', categoria: 'lacteos', costo: '6,2', precio: '8', minimo: '' });
    expect(ok.ok && ok.datos).toMatchObject({ nombre: 'Leche 1 L', costo: 6.2, minimo: 0 });
    expect(validarProducto({ codigo: 'X', nombre: '', categoria: 'nada', costo: '-1', precio: '0', minimo: '1.5' })).toMatchObject({ ok: false });
  });
  it('calcula la diferencia del cierre', () => {
    expect(diferenciaCierre(120.5, 115)).toBe(-5.5);
  });
  it('escapa el CSV con punto y coma y comillas', () => {
    expect(filasCsv(['a', 'b'], [['x;y', 1.5]])).toBe('\uFEFFa;b\r\n"x;y";1,5');
  });
});
