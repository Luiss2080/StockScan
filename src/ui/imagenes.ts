/**
 * Catálogo central de imágenes. Las pantallas piden las imágenes por nombre desde aquí,
 * así un cambio de archivo se hace en un solo lugar. Organización en assets/images/:
 * marca/ (ícono, splash, PDF), cabeceras/, decor/, bienvenida/, ilustraciones/, vacios/ y categorias/ (catálogo).
 */
import type { ImageSourcePropType } from 'react-native';

import { esCategoria, type Categoria } from '../lib/producto';

export const imagenes = {
  logo: require('../../assets/images/marca/icon.png'),
  marcaPdf: require('../../assets/images/marca/informe-marca.png'),
  cabeceraLogin: require('../../assets/images/cabeceras/cabecera-login.png'),
  pieLogin: require('../../assets/images/cabeceras/pie-login.png'),
  cabeceraInicio: require('../../assets/images/cabeceras/cabecera-inicio.png'),
  curva: require('../../assets/images/decor/card-curve.png'),
  vacios: {
    productos: require('../../assets/images/vacios/vacio-productos.png'),
    lotes: require('../../assets/images/vacios/vacio-lotes.png'),
    alertas: require('../../assets/images/vacios/vacio-alertas.png'),
    busqueda: require('../../assets/images/vacios/vacio-busqueda.png'),
    avisos: require('../../assets/images/vacios/vacio-avisos.png'),
    ventas: require('../../assets/images/vacios/vacio-ventas.png'),
    ayuda: require('../../assets/images/vacios/vacio-ayuda.png'),
    usuarios: require('../../assets/images/vacios/vacio-usuarios.png'),
    reporte: require('../../assets/images/vacios/vacio-reporte.png'),
  },
  bienvenida: {
    escanear: require('../../assets/images/bienvenida/bienvenida-escanear.png'),
    lotes: require('../../assets/images/bienvenida/bienvenida-lotes.png'),
    ofertas: require('../../assets/images/bienvenida/bienvenida-ofertas.png'),
  },
  ilustraciones: {
    sinCamara: require('../../assets/images/ilustraciones/sin-camara.png'),
    vencimiento: require('../../assets/images/ilustraciones/vencimiento.png'),
    sinRotacion: require('../../assets/images/ilustraciones/sin-rotacion.png'),
    oferta: require('../../assets/images/ilustraciones/oferta.png'),
    reporte: require('../../assets/images/ilustraciones/reporte.png'),
    respaldo: require('../../assets/images/ilustraciones/respaldo.png'),
  },
} as const;

/** Catálogo de categorías: una ilustración por categoría de producto. */
const CATEGORIAS: Record<Categoria, ImageSourcePropType> = {
  abarrotes: require('../../assets/images/categorias/abarrotes.png'),
  bebidas: require('../../assets/images/categorias/bebidas.png'),
  lacteos: require('../../assets/images/categorias/lacteos.png'),
  limpieza: require('../../assets/images/categorias/limpieza.png'),
  farmacia: require('../../assets/images/categorias/farmacia.png'),
  cuidado: require('../../assets/images/categorias/cuidado.png'),
  snacks: require('../../assets/images/categorias/snacks.png'),
  otros: require('../../assets/images/categorias/otros.png'),
};

export const imagenCategoria = (c: string | null | undefined): ImageSourcePropType => (esCategoria(c) ? CATEGORIAS[c] : CATEGORIAS.otros);

/** Proporciones (ancho ÷ alto) de las cabeceras. */
export const proporciones = { cabeceraLogin: 1536 / 977, cabeceraInicio: 1536 / 685, pieLogin: 1536 / 466 } as const;
