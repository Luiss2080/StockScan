<div align="center">
  <img src="docs/assets/logo.svg" width="96" alt="Logo de StockScan" />
  <h1>StockScan</h1>
  <p><b>Alertas de vencimiento y productos sin rotación, con sugerencia de oferta.</b></p>
  <img src="https://img.shields.io/badge/estado-1.0.0%20sin%20publicar-teal?style=for-the-badge" alt="Estado: en desarrollo" />
  <img src="https://img.shields.io/badge/Expo-000020?style=for-the-badge&logo=expo" alt="Expo" />
  <img src="https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react" alt="React_Native" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite" alt="SQLite" />
  <img src="https://img.shields.io/badge/Licencia-MIT-green?style=for-the-badge" alt="Licencia-MIT" />
  <img src="https://img.shields.io/github/last-commit/Luiss2080/StockScan" alt="Último commit" />
  <img src="https://img.shields.io/badge/PRs-bienvenidos-brightgreen.svg" alt="PRs bienvenidos" />
  <p>
    <a href="#inicio-rápido">Inicio rápido</a> ·
    <a href="#características">Características</a> ·
    <a href="#arquitectura">Arquitectura</a> ·
    <a href="#pruebas">Pruebas</a> ·
    <a href="#lo-que-todavía-no-existe">Limitaciones</a> ·
    <a href="#contribuir">Contribuir</a>
  </p>
</div>

**StockScan** es una app móvil para Android e iOS que funciona sin conexión: escaneas el código de barras, cargas cada entrada como un lote con su vencimiento y la app te avisa qué vence pronto, qué no se vende y cuánto descontar para no perder mercadería.

**Para:** farmacias, minimarkets y distribuidoras · **Estado:** 1.0.0 sin publicar (probada en la versión web; falta el teléfono real)

## Vista rápida

<table>
  <tr>
    <td align="center" valign="top" width="25%"><img src="docs/capturas/telefono_02_inicio_claro.png" width="100%" alt="Inicio de StockScan" /><br /><sub>Inicio</sub></td>
    <td align="center" valign="top" width="25%"><img src="docs/capturas/telefono_04_ficha.png" width="100%" alt="Ficha de producto con sus lotes" /><br /><sub>Ficha con lotes</sub></td>
    <td align="center" valign="top" width="25%"><img src="docs/capturas/telefono_08_alertas.png" width="100%" alt="Alertas por días restantes" /><br /><sub>Alertas</sub></td>
    <td align="center" valign="top" width="25%"><img src="docs/capturas/telefono_12_reporte.png" width="100%" alt="Reporte de pérdidas evitadas" /><br /><sub>Reporte</sub></td>
  </tr>
</table>

Capturas de la versión web a tamaño de teléfono con los datos de demostración. Todas están en [docs/capturas](docs/capturas).

## Características

| Función | Detalle |
|---|---|
| Escáner de códigos | Cámara con sonido y vibración; abre la ficha o el alta con el código cargado. Sin permiso (o en la web) se escribe el código |
| Lotes con vencimiento | Cada entrada es un lote; las ventas salen primero del que vence antes |
| Alertas | Tramos de 7, 15 y 30 días y vencidos, con recordatorio diario local |
| Sin rotación | Productos sin ventas en 15, 30, 60 o 90 días y su costo inmovilizado |
| Ofertas | Descuento sugerido según los días restantes, con aviso si baja del costo; reglas editables |
| Pérdidas evitadas | Reporte mensual de lo vendido en alerta frente a lo perdido, exportable a CSV |
| Venta y caja | Venta de varios productos, historial, cierre diario con diferencia y estadísticas |
| Equipo | Dueño y encargados con permisos distintos, respaldo y restauración |

Cuentas de prueba: [docs/CREDENCIALES.md](docs/CREDENCIALES.md) (`rosa`, `diego` y `carla`, contraseña `stock123`, solo en modo demostración).

## Arquitectura

```mermaid
flowchart LR
    P["Pantallas<br/>app/ (Expo Router)"] --> C["Componentes y reglas<br/>src/components y src/lib"]
    C --> D["Consultas<br/>src/db"]
    D --> S[("SQLite<br/>en el dispositivo")]
```

| Capa | Tecnología |
|---|---|
| App | React Native + Expo (TypeScript) |
| Navegación | Expo Router |
| Datos | SQLite local (expo-sqlite) |
| Pruebas | Jest |

<details>
<summary>Estructura de carpetas</summary>

```text
StockScan/
├── app/        # Pantallas y rutas
├── src/        # Base de datos, componentes y lógica
├── docs/       # Propuesta, planes y estado
└── .github/    # CI y plantillas
```

</details>

## Inicio rápido

| Requisito | Versión |
|---|---|
| Node.js | 20 o superior |
| Teléfono o emulador | Expo Go, o un emulador de Android o iOS |

1. Clona el repositorio e instala las dependencias.
   ```bash
   git clone https://github.com/Luiss2080/StockScan.git
   cd StockScan
   npm install
   ```
2. Levanta la app.
   ```bash
   npm run web       # versión web en http://localhost:8101 (código escrito a mano)
   npx expo start    # Expo Go en el teléfono, con la cámara
   ```

## Pruebas

```bash
npm test
npx tsc --noEmit
npx expo lint
```

## Seguridad

- Los datos quedan en el teléfono, en una base SQLite por negocio. No hay servidor ni sincronización.
- Cada persona entra con usuario y contraseña (guardada con hash y sal); los intentos fallidos se limitan.
- Respaldo y restauración en un archivo desde **Cuenta → Respaldo**, y borrado de datos personales.
- Los problemas de seguridad se informan según la [política de seguridad](SECURITY.md).

## Lo que todavía no existe

- Prueba en un teléfono real, APK y piloto con clientes: hasta ahora se ejecutó en la versión web.
- Facturación fiscal y cobros en línea (fuera de la 1.0).

### Roadmap

1. Completar la base (4 días)
2. Núcleo de la propuesta (9 días)
3. Diferenciador (7 días)
4. Piloto y lanzamiento (12 días)

[Propuesta](docs/PROPUESTA.md) · [Especificación base](docs/SPEC.md) · [Plan](docs/PLAN.md) · [Planning](docs/PLANNING.md) · [Roadmap](docs/ROADMAP.md) · [Backlog](docs/BACKLOG.md) · [Estado del código](docs/ESTADO.md)

## Contribuir

Lee la [guía de contribución](CONTRIBUTING.md) y el [código de conducta](CODE_OF_CONDUCT.md). Seguridad: [SECURITY.md](SECURITY.md). Ayuda: [SUPPORT.md](SUPPORT.md).

## Licencia

Licencia MIT. Ver [LICENSE](LICENSE).

<div align="center">
  <sub>Hecho por Luiss2080 · Alertas de vencimiento y productos sin rotación, con sugerencia de oferta</sub>
</div>
