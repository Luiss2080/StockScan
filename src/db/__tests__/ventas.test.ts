import { registrarBaja, registrarEntrada } from '../lotes';
import { crearProducto } from '../productos';
import { baseEnMemoria } from '../pruebas/memoria';
import { anularVenta, cerrarDia, MENSAJE_DIA_CERRADO, registrarVenta } from '../ventas';
import { MIGRACIONES } from '../schema';
import { migrar } from '../index';

async function preparar() {
  const db = baseEnMemoria();
  await migrar(db, MIGRACIONES);
  const id = await crearProducto(db, { codigo: '12345670', nombre: 'Leche', categoria: 'lacteos', costo: 5, precio: 8, minimo: 2 }, '2026-01-01');
  const tarde = await registrarEntrada(db, id, { cantidad: 10, vence: '2099-06-01', costo: 5 }, 'rosa');
  const pronto = await registrarEntrada(db, id, { cantidad: 4, vence: '2099-01-01', costo: 5 }, 'rosa');
  return { db, id, tarde, pronto };
}

const cantidad = async (db: Awaited<ReturnType<typeof preparar>>['db'], lote: number) => (await db.getFirstAsync<{ cantidad: number }>('SELECT cantidad FROM lotes WHERE id = ?', lote))?.cantidad;

describe('ventas en la base', () => {
  it('descuenta primero del lote que vence antes, en una transacción', async () => {
    const { db, id, tarde, pronto } = await preparar();
    const v = await registrarVenta(db, [{ producto_id: id, cantidad: 6 }], 'diego');
    expect(v.total).toBe(48);
    expect(await cantidad(db, pronto)).toBe(0);
    expect(await cantidad(db, tarde)).toBe(8);
  });

  it('si no alcanza no guarda nada', async () => {
    const { db, id, tarde } = await preparar();
    await expect(registrarVenta(db, [{ producto_id: id, cantidad: 50 }], 'diego')).rejects.toThrow(/solo hay 14/);
    expect(await cantidad(db, tarde)).toBe(10);
    expect((await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM ventas'))?.n).toBe(0);
  });

  it('anular devuelve las unidades, salvo con el día cerrado', async () => {
    const { db, id, pronto } = await preparar();
    const v = await registrarVenta(db, [{ producto_id: id, cantidad: 2 }], 'diego');
    await anularVenta(db, v.id);
    expect(await cantidad(db, pronto)).toBe(4);
    const otra = await registrarVenta(db, [{ producto_id: id, cantidad: 1 }], 'diego');
    const c = await cerrarDia(db, 7, 'rosa', null);
    expect(c.diferencia).toBe(-1);
    await expect(anularVenta(db, otra.id)).rejects.toThrow(MENSAJE_DIA_CERRADO);
  });

  it('una baja no puede pasar lo que queda en el lote', async () => {
    const { db, pronto } = await preparar();
    await expect(registrarBaja(db, pronto, 5, 'vencido', 'rosa')).rejects.toThrow(/más de lo que queda/);
    await registrarBaja(db, pronto, 4, 'vencido', 'rosa');
    expect(await cantidad(db, pronto)).toBe(0);
  });
});
