#!/usr/bin/env bash
# Crea los issues del plan de StockScan. Ejecutar una sola vez dentro del repo.
set -e
gh issue create --title "[F1-T1] Probar la base en un teléfono" --body "Fase 1: Completar la base. Criterio: Creo y consulto registros en modo avión sin errores. Ver docs/PLANNING.md."
gh issue create --title "[F1-T2] Editar y borrar registros" --body "Fase 1: Completar la base. Criterio: Corrijo o elimino un registro, con confirmación antes de borrar. Ver docs/PLANNING.md."
gh issue create --title "[F2-T1] Escaneo de código de barras" --body "Fase 2: Núcleo de la propuesta. Criterio: Escanear un código abre el producto o propone crearlo. Ver docs/PLANNING.md."
gh issue create --title "[F2-T2] Lotes con fecha de vencimiento" --body "Fase 2: Núcleo de la propuesta. Criterio: Un producto admite varios lotes con fechas distintas. Ver docs/PLANNING.md."
gh issue create --title "[F2-T3] Alertas por días restantes" --body "Fase 2: Núcleo de la propuesta. Criterio: Veo los lotes que vencen en 30, 15 y 7 días. Ver docs/PLANNING.md."
gh issue create --title "[F3-T1] Lista sin rotación" --body "Fase 3: Diferenciador. Criterio: Listo productos sin ventas en el período elegido. Ver docs/PLANNING.md."
gh issue create --title "[F3-T2] Sugerencia de oferta" --body "Fase 3: Diferenciador. Criterio: Se propone un descuento según los días restantes. Ver docs/PLANNING.md."
gh issue create --title "[F3-T3] Reporte de pérdidas evitadas" --body "Fase 3: Diferenciador. Criterio: El reporte suma lo vendido de lotes en alerta. Ver docs/PLANNING.md."
gh issue create --title "[F4-T1] Piloto con 1 a 3 clientes" --body "Fase 4: Piloto y lanzamiento. Criterio: Usan la app dos semanas y anoto qué falta. Ver docs/PLANNING.md."
gh issue create --title "[F4-T2] APK y release v1.0.0" --body "Fase 4: Piloto y lanzamiento. Criterio: El APK instala y funciona en un teléfono limpio. Ver docs/PLANNING.md."
