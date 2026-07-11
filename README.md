# CABA Salud 🏥

Mapa interactivo de infraestructura de salud pública en la Ciudad Autónoma de Buenos Aires (CABA), desarrollado con **Leaflet.js**. Permite visualizar y explorar la ubicación de farmacias y hospitales de la ciudad de forma geolocalizada.

🔗 **Demo en vivo:** [denplus007.github.io/CABA-Salud](https://denplus007.github.io/CABA-Salud/)

## Funcionalidades

- Visualización de capas de **hospitales** y **farmacias** sobre un mapa interactivo de CABA.
- Agrupamiento de marcadores (clustering) para mejorar la legibilidad en zonas con alta densidad de puntos.
- Geolocalización del usuario para ubicar el establecimiento de salud más cercano.
- Barra lateral (sidebar) con información adicional de cada punto.
- Captura de pantalla del mapa desde la propia interfaz.
- Diseño responsive con Bootstrap.

## Tecnologías utilizadas

- **[Leaflet.js](https://leafletjs.com/)** — motor de mapas interactivos
- **Bootstrap 5** — estilos y diseño responsive
- **Webpack** — bundling y build de producción
- **Babel** — transpilación de JS moderno para compatibilidad con navegadores
- **Python** — script de geocodificación de direcciones (`geocodificar_caba.py`)
- **GitHub Pages** — despliegue del sitio

Plugins de Leaflet utilizados:
- `leaflet.markercluster` — agrupamiento de marcadores
- `leaflet.locatecontrol` — geolocalización del usuario
- `leaflet-sidebar` — panel lateral de información
- `leaflet-easybutton` — botones de acción personalizados
- `leaflet-simple-map-screenshoter` — captura de pantalla del mapa
- `leaflet.smooth_marker_bouncing` — animaciones de marcadores

## Estructura del proyecto

## Instalación y uso local

Cloná el repositorio e instalá las dependencias:

```bash
git clone git@github.com:DenPlus007/CABA-Salud.git
cd CABA-Salud
npm install
```

**Modo desarrollo** (levanta un servidor local con recarga automática):

```bash
npm start
```

Esto abre el proyecto en `http://localhost:8080`.

**Build de producción:**

```bash
npm run build
```

Los archivos optimizados se generan en la carpeta `dist/`.

**Despliegue a GitHub Pages:**

```bash
npm run deploy
```
## Mejoras pendientes

- Mejorar la ubicación geográfica de las capas de Farmacias.
- Revisar la precisión de la capa de Hospitales.
- Validar las coordenadas con fuentes oficiales del GCBA.
- Optimizar la geocodificación de los establecimientos.
- 
## Autor

Desarrollado por **DEN**

## Licencia

Este proyecto está bajo la licencia especificada en [LICENSE](./LICENSE).
