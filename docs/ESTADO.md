# Estado del código

## Ya funciona
- Listado y alta de producto: `app/index.tsx`, `app/nuevo.tsx`.
- Detalle con entradas, ventas y "stock actual": `app/detalle/[id].tsx`.
- Validación de formularios con pruebas: `src/lib/modelo.ts`.
- Tablas en `src/db/schema.ts`; formularios y consultas en `src/config.ts`.

Falta probarlo en un teléfono o emulador. Todavía no se puede editar ni borrar.

## Siguiente (ver [PLAN.md](PLAN.md))
- [ ] Editar y borrar registros
- [ ] Escanear el código con la cámara
- [ ] Venta de varios productos
- [ ] Alertas de vencimiento
- [ ] Productos sin movimiento
- [ ] Cierre diario

## Cómo empezar
```bash
npm install
npx expo start
```
