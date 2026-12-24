# Imágenes para generar con Codex — StockScan

> Objetivo: que StockScan tenga el mismo acabado visual que **CrucePass**: logo 3D con escena, cabecera de login con
> escena a la derecha y zona libre a la izquierda, pie de login con ola oscura, cabecera de inicio con curva, curva
> decorativa de las hojas, ilustraciones de bienvenida y de estados vacíos, y un catálogo propio (categorías de
> productos).

## Cómo usar este archivo

1. Cada prompt se pega tal cual en Codex, seguido de las **restricciones comunes** (sección 1).
2. Se genera con el **tamaño de generación** indicado y se recorta o redimensiona al **tamaño final**.
3. Se guarda con el nombre exacto en `assets/images/<tipo>/` (una subcarpeta por tipo). Cada PNG pesa menos de 500 KB.
4. Se revisa la lista de control del final antes del commit (un commit por imagen: «Imagen: <nombre>»).
5. Las imágenes se piden desde el catálogo central `src/ui/imagenes.ts`; ninguna pantalla hace `require` suelto.

## 1. Restricciones comunes (van al final de cada prompt)

```
Restricciones: sin texto, sin letras, sin números, sin logos ni marcas reales (tampoco en envases, cajas, etiquetas,
carteles, pantallas ni ropa: todo es genérico con superficies lisas de color), sin rostros realistas identificables,
sin marcas de agua. Los códigos de barras que aparezcan son patrones genéricos de rayas sin números. Alta definición,
bordes limpios.
```

## 2. Concepto visual

La **trastienda de un minimarket o una farmacia de barrio en Santa Cruz de la Sierra**: estantes ordenados con
cajas y frascos de colores lisos, una encargada con delantal turquesa que apunta su teléfono al **código de barras**
de una caja y una luz de lectura que brilla, etiquetas de vencimiento con un reloj pequeño y una etiqueta de oferta
lisa. El símbolo de la app es **un código de barras turquesa con un marco de escáner y una caja**. Luz cálida y
limpia. Las personas son pequeñas, de espaldas o de perfil, sin rostros.

## 3. Paleta (de `src/theme.ts`)

| Token | Hex | Uso en las imágenes |
|---|---|---|
| `primario` | `#14B8A6` | Turquesa principal: escáner, cajas, brillos |
| `secundario` | `#0F766E` | Turquesa profundo: sombras, inicio del degradado |
| `claro` | `#5EEAD4` | Brillos y reflejos |
| `suave` | `#CCFBF1` | Cielo claro, fondos suaves |
| `oscuro` | `#134E4A` | Turquesa noche: olas oscuras y siluetas |
| `fondo` | `#F1F5F9` | Color al que se funden las curvas inferiores |
| acento cálido | `#F59E0B` | Etiquetas de oferta y pequeños destellos |
| estados | `#DC2626` / `#EA580C` | Solo en vencimiento cercano y pérdida |

## 4. La fórmula CrucePass, adaptada

| Pieza en CrucePass | Equivalente en StockScan |
|---|---|
| `logo.png` (bus 3D, arco) | `marca/icon.png`: código de barras turquesa con marco de escáner sobre una caja |
| `cabecera_login.png` | `cabeceras/cabecera-login.png`: estantes del minimarket con la encargada escaneando |
| `pie_login.png` | `cabeceras/pie-login.png`: ola turquesa noche con siluetas de estantes |
| `cabecera_estudiante.png` | `cabeceras/cabecera-inicio.png`: mano con teléfono leyendo una caja en el depósito |
| Ola de las tarjetas | `decor/card-curve.png` (ola turquesa) |
| Bienvenida y vacíos | `bienvenida/*`, `ilustraciones/*` y `vacios/*` |
| Catálogo propio | `categorias/*` (8 categorías de productos) |

Las imágenes no llevan texto: `NOMBRE` y `ESLOGAN` de `src/theme.ts` los pone el código.

## 5. Marca

### 5.1 `marca/icon.png` — Generación 1024×1024 · Final 1024×1024 · opaco
```
Ícono de aplicación móvil para "StockScan", inventario con escáner de códigos de barras para pequeños negocios.
Ilustración 3D semirrealista, brillante y limpia, como un ícono premium. Cuadrado con esquinas muy redondeadas que
ocupa todo el lienzo. En primer plano, una caja de cartón turquesa claro con un código de barras genérico blanco y
negro en relieve, rodeado por cuatro esquinas de marco de escáner gruesas y brillantes; una línea de luz #5EEAD4 cruza
las rayas como un láser. Abajo a la derecha, una etiqueta pequeña con un reloj ámbar #F59E0B. Fondo: degradado
diagonal de #0F766E a #14B8A6, con un arco grueso turquesa noche #134E4A con filo brillante en el borde inferior.
Se tiene que entender a 48 px.
```

### 5.2 `marca/adaptive-icon.png` — 1024×1024 · transparente
```
El mismo símbolo del ícono de StockScan (caja turquesa con código de barras genérico y marco de escáner, etiqueta con
reloj ámbar), estilo 3D brillante, fondo totalmente transparente, centrado dentro del 60% central del lienzo.
```

### 5.3 `marca/splash.png` — Generación 1024×1536 · Final 1284×2778 · opaco
```
Pantalla de carga vertical para StockScan. Degradado vertical de #0F766E (abajo) a #14B8A6 (arriba) con ondas curvas
sutiles. En el centro, el ícono de la app (caja con código de barras y marco de escáner) con un halo #CCFBF1. En el
tercio inferior, siluetas muy tenues de estantes con cajas y frascos en un turquesa más oscuro y una línea curva fina
#134E4A de lado a lado. Minimalista.
```

### 5.4 `marca/favicon.png` — se deriva del ícono (48×48).

### 5.5 `marca/informe-marca.png` — Generación 1536×1024 · Final 1200×300 · transparente
```
Franja horizontal decorativa para el encabezado de un reporte impreso: a la izquierda, el símbolo de StockScan en 3D
suave; hacia la derecha, ondas turquesa #14B8A6 y #5EEAD4 que se desvanecen a transparente. Fondo transparente y
mucho espacio libre a la derecha.
```

## 6. Cabeceras

### 6.1 `cabeceras/cabecera-login.png` — Generación 1536×1024 · Final 1536×977 · opaco
```
Ilustración horizontal 3D estilizada. A la DERECHA (60%): estantes de un minimarket con cajas, frascos y botellas de
colores lisos sin etiquetas legibles, una encargada pequeña de espaldas con delantal turquesa #14B8A6 que apunta su
teléfono al código de barras genérico de una caja; un brillo de lectura #5EEAD4. Una etiqueta de oferta ámbar lisa
cuelga de un estante. A la IZQUIERDA (40%): zona limpia casi blanca (#F0FDFA) con degradado suave para el nombre de la
app. Abajo, una curva suave que se funde con #F1F5F9.
```

### 6.2 `cabeceras/pie-login.png` — Generación 1536×1024 · Final 1536×466 · opaco
```
Franja horizontal para el pie de un login. Arriba color liso #F1F5F9 que baja hacia una ola ancha turquesa noche
#134E4A con un filo fino #14B8A6 brillante. Dentro de la ola, siluetas tenues de estantes con cajas y frascos, en
turquesa un poco más claro, y pequeñas luces cálidas #F59E0B. Sin personas.
```

### 6.3 `cabeceras/cabecera-inicio.png` — Generación 1536×1024 · Final 1536×685 · opaco
```
Ilustración horizontal 3D estilizada: depósito de un pequeño negocio con pilas de cajas turquesa y cartón, una mano
que sostiene un teléfono escaneando el código de barras genérico de una caja, una tablilla con una lista lisa. La
escena ocupa la DERECHA; la izquierda queda más oscura y despejada (#0F766E a #134E4A) para texto blanco encima.
```

## 7. Decoración — `decor/card-curve.png` — Generación 1536×1024 · Final 1200×300 · transparente
```
Ola decorativa abstracta que sube desde la esquina inferior derecha: dos capas de curvas suaves en #14B8A6 al 35% y
#5EEAD4 al 25% de opacidad. Fondo totalmente transparente, el resto del lienzo vacío.
```

## 8. Bienvenida (3 pasos) — Generación 1024×1024 · Final 720×720 · transparente

| Archivo | Prompt |
|---|---|
| `bienvenida/bienvenida-escanear.png` | `Ilustración 3D suave: un teléfono turquesa #0F766E con la cámara apuntando al código de barras genérico de una caja; un marco de escáner brillante #5EEAD4 y un círculo con check. Fondo transparente.` |
| `bienvenida/bienvenida-lotes.png` | `Ilustración 3D suave: tres cajas apiladas, cada una con una etiqueta lisa de distinto color y un pequeño calendario con reloj al lado, que representan lotes con fecha de vencimiento. Turquesa #14B8A6 dominante. Fondo transparente.` |
| `bienvenida/bienvenida-ofertas.png` | `Ilustración 3D suave: una etiqueta de oferta ámbar #F59E0B con un signo de porcentaje hecho de formas, junto a un gráfico de barras turquesa que sube y unas monedas lisas. Fondo transparente.` |

## 9. Ilustraciones — Generación 1024×1024 · Final 600×600 · transparente

| Archivo | Uso | Prompt |
|---|---|---|
| `ilustraciones/sin-camara.png` | Sin permiso de cámara o web (RP-01) | `Ilustración 3D suave: una cámara de teléfono con una línea diagonal suave y, al lado, un teclado numérico turquesa #14B8A6 para escribir el código. Fondo transparente.` |
| `ilustraciones/vencimiento.png` | Alertas (HU-03) | `Ilustración 3D suave: un frasco genérico y una caja con una etiqueta lisa y un reloj de arena con arena naranja #EA580C, y una campana turquesa pequeña. Fondo transparente.` |
| `ilustraciones/sin-rotacion.png` | Sin rotación (HU-04) | `Ilustración 3D suave: una caja turquesa cubierta de un poco de polvo sobre un estante, con telarañas suaves y una moneda quieta al lado. Fondo transparente.` |
| `ilustraciones/oferta.png` | Sugerencia de oferta (HU-05) | `Ilustración 3D suave: una etiqueta de precio turquesa con una flecha hacia abajo y una etiqueta de oferta ámbar #F59E0B atada con hilo. Fondo transparente.` |
| `ilustraciones/reporte.png` | Reporte (HU-06) | `Ilustración 3D suave: un documento con gráfico de barras turquesa y una dona, junto a una alcancía turquesa con una moneda entrando. Fondo transparente.` |
| `ilustraciones/respaldo.png` | Respaldo | `Ilustración 3D suave: un teléfono turquesa del que sale una caja fuerte pequeña con un escudo y una flecha circular de restaurar. Fondo transparente.` |

## 10. Estados vacíos — Generación 1024×1024 · Final 480×480 · transparente (un solo objeto turquesa, sombras suaves)

| Archivo | Pantalla | Objeto |
|---|---|---|
| `vacios/vacio-productos.png` | Productos | `Un estante turquesa vacío con una caja abierta y un signo más suave.` |
| `vacios/vacio-lotes.png` | Lotes del producto | `Una caja de cartón abierta y vacía con una etiqueta lisa de fecha.` |
| `vacios/vacio-alertas.png` | Alertas sin lotes | `Un escudo turquesa con un check que protege una caja.` |
| `vacios/vacio-busqueda.png` | Búsqueda sin resultados | `Una lupa turquesa sobre un código de barras genérico borroso.` |
| `vacios/vacio-avisos.png` | Notificaciones | `Una campana turquesa dormida con zetas hechas de puntos, sin letras.` |
| `vacios/vacio-ventas.png` | Historial sin movimientos | `Una canasta de compras turquesa vacía con una flecha de puntos que entra.` |
| `vacios/vacio-ayuda.png` | Ayuda sin resultados | `Un salvavidas turquesa y blanco con un signo de pregunta hecho de puntos.` |
| `vacios/vacio-usuarios.png` | Equipo | `Dos delantales turquesa colgados en un perchero.` |
| `vacios/vacio-reporte.png` | Reporte vacío | `Un gráfico de barras turquesa vacío con una hoja en blanco.` |

## 11. Catálogo propio: categorías — Generación 1024×1024 · Final 256×256 · transparente

Objeto 3D redondeado tipo ícono, iluminación suave, una sola pieza, sin etiquetas legibles.

| Archivo | Categoría | Objeto |
|---|---|---|
| `categorias/abarrotes.png` | Abarrotes | `Una bolsa de arroz lisa turquesa y un frasco de aceite genérico.` |
| `categorias/bebidas.png` | Bebidas | `Una botella y una lata genéricas lisas en turquesa y ámbar.` |
| `categorias/lacteos.png` | Lácteos | `Una caja de leche lisa blanca y turquesa con un trozo de queso.` |
| `categorias/limpieza.png` | Limpieza | `Un rociador y una esponja genéricos turquesa.` |
| `categorias/farmacia.png` | Farmacia | `Un frasco de remedio genérico con una cruz lisa turquesa y una tira de pastillas.` |
| `categorias/cuidado.png` | Cuidado personal | `Un frasco de champú liso y un cepillo de dientes, turquesa claro.` |
| `categorias/snacks.png` | Snacks | `Una bolsa de papas lisa ámbar y unas galletas redondas.` |
| `categorias/otros.png` | Otros | `Una caja de cartón cerrada con cinta turquesa.` |

## 12. Lista de control antes del commit
- [x] Sin texto, letras, números ni marcas (revisar envases y carteles).
- [x] Códigos de barras genéricos sin números.
- [x] Transparencia real donde se pidió; esquinas negras rellenadas.
- [x] Tamaño final exacto y menos de 500 KB.
- [x] Turquesa como color dominante.
- [x] Guardada en su subcarpeta y registrada en `src/ui/imagenes.ts`.

## 13. Inventario
| Archivo | Estado |
|---|---|
| marca/icon.png, adaptive-icon.png, splash.png, favicon.png, informe-marca.png | generada con Codex, revisada y en uso |
| cabeceras/cabecera-login.png, pie-login.png, cabecera-inicio.png | generada con Codex, revisada y en uso |
| decor/card-curve.png | generada con Codex, revisada y en uso |
| bienvenida/* (3) | generada con Codex, revisada y en uso |
| ilustraciones/* (6) | generada con Codex, revisada y en uso |
| vacios/* (9) | generada con Codex, revisada y en uso |
| categorias/* (8) | generada con Codex, revisada y en uso |
