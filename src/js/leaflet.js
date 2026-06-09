// ============================================
// leaflet.js — imports y configuración global
// CABA GeoApp · DEN · GeoFly
// ============================================

// images
import markerImg from '../assets/images/marker.png';

// css Leaflet y plugins
import '../../node_modules/leaflet/dist/leaflet.css';
import '../../node_modules/leaflet.locatecontrol/dist/L.Control.Locate.css';
import '../../node_modules/leaflet-sidebar/src/L.Control.Sidebar.css';
import '../../node_modules/leaflet-easybutton/src/easy-button.css';
import '../../node_modules/leaflet.markercluster/dist/MarkerCluster.css';
import '../../node_modules/leaflet.markercluster/dist/MarkerCluster.Default.css';

// js Leaflet core
import * as L from 'leaflet';
import 'leaflet.locatecontrol';
import 'leaflet-sidebar';
import 'leaflet.smooth_marker_bouncing';
import 'leaflet-easybutton';
import 'leaflet.markercluster';
import { SimpleMapScreenshoter } from 'leaflet-simple-map-screenshoter';

// Icono personalizado
L.Marker.prototype.setIcon(
    L.icon({
        iconUrl: markerImg,
        shadowUrl: undefined,
        iconSize: [30, 30],
        shadowSize: [30, 30],
        iconAnchor: [15, 30],
        popupAnchor: [0, -32],
    })
);

export { L, SimpleMapScreenshoter };
