// ============================================
// map.js — CABA Salud App
// Hospitales · Farmacias · Rutas
// DEN · GeoFly
// ============================================

import { L, SimpleMapScreenshoter } from './leaflet';
import hospitalImg from '../assets/images/hospital2.png';
import farmaciaImg from '../assets/images/farmacia.png';
import { router, CABA_CENTER, CABA_ZOOM } from '../services/mapbox';
import { fireToast } from './toast';
import { barriosGeoJSON, comunaColors, comunaInfo, farmaciasGeoJSON, hospitalesGeoJSON } from './geojson-data';

// ============================================
// MAPA BASE
// ============================================
const CABA_FULL_BOUNDS = L.latLngBounds(
    L.latLng(-34.708, -58.534),   // SW exacto CABA
    L.latLng(-34.527, -58.335)    // NE exacto CABA
);

const map = L.map('map', {
    zoomControl: true,
    maxBounds: L.latLngBounds(
        L.latLng(-34.740, -58.580),  // SW con margen generoso
        L.latLng(-34.500, -58.295)   // NE con margen generoso
    ),
    maxBoundsViscosity: 1.0,
    minZoom: 11,
});

// Zoom fijo 13 — CABA grande desde el inicio
map.setView([-34.6037, -58.4200], 10);

L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a> · CABA Salud · DEN · GeoFly',
    subdomains: 'abcd',
    maxZoom: 20
}).addTo(map);

const CABA_BOUNDS = L.latLngBounds(L.latLng(-34.705, -58.532), L.latLng(-34.527, -58.335));

// ============================================
// GPS
// ============================================
const gpsControl = L.control.locate({
    initialZoomLevel: 15,
    flyTo: true,
    strings: { title: 'Mi ubicación' }
}).addTo(map);

map.on('locationfound', (e) => {
    originMarker.setLatLng(e.latlng);
    // Volar a la ubicación del usuario manteniendo el zoom actual
    map.setView(e.latlng, Math.max(map.getZoom(), 13), { animate: true });
    fireToast.success('Ubicación encontrada — origen actualizado');
});

map.on('locationerror', () => {
    fireToast.warning('No se pudo obtener la ubicación GPS');
});

// Solicitar ubicación al cargar — silencioso si el usuario deniega
gpsControl.start();

// ============================================
// MARCADOR DE ORIGEN ARRASTRABLE
// ============================================
const originIcon = L.divIcon({
    className: '',
    html: `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="28" viewBox="0 0 22 28" style="cursor:grab;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.5));display:block;">
        <ellipse cx="11" cy="10" rx="9" ry="9" fill="#e53935"/>
        <circle  cx="11" cy="10" r="4"  fill="white"/>
        <polygon points="11,28 3,19 19,19" fill="#e53935"/>
    </svg>`,
    iconSize: [22, 28], iconAnchor: [11, 28],
});

let originMarker = L.marker(CABA_CENTER, {
    icon: originIcon,
    draggable: true,
    zIndexOffset: 1000,
    title: 'Origen — arrastrá para mover',
}).addTo(map);

originMarker.bindTooltip('Origen de ruta<br><small>Arrastrá para mover</small>', {
    permanent: false, direction: 'top', offset: [0, -30], className: 'origin-tooltip',
});

let activeRoute = null;
let selectedRouteCoords = null;
let selectedRouteDestName = '';

originMarker.on('dragend', () => {
    fireToast.info('Origen actualizado');
    if (activeRoute && selectedRouteCoords) calculateRoute(selectedRouteCoords, selectedRouteDestName);
});

// ============================================
// BARRIOS (48 polígonos reales)
// ============================================
const barriosLayer = L.geoJSON(barriosGeoJSON, {
    style: () => ({
        color: '#58a6ff', weight: 1.5, opacity: 0.85,
        fillColor: '#58a6ff', fillOpacity: 0.10,
    }),
    onEachFeature: (feature, layer) => {
        const { barrio, comuna, area_km2 } = feature.properties;
        const info = comunaInfo[comuna] || { barrios: '' };
        layer.bindTooltip(
            '<div class="barrio-tooltip-inner">' +
            '<strong>' + barrio + '</strong>' +
            '<span>Comuna ' + comuna + ' · ' + area_km2 + ' km²</span>' +
            '</div>',
            { permanent: false, direction: 'top', className: 'barrio-tooltip', sticky: true, offset: [0, -4] }
        );
        layer.on('mouseover', () => { layer.setStyle({ fillOpacity: 0.28, weight: 2.5 }); layer.bringToFront(); });
        layer.on('mouseout',  () => { layer.setStyle({ fillOpacity: 0.10, weight: 1.5 }); });
    }
}).addTo(map);

// ============================================
// RUTA
// ============================================
const drawRoute = (geoJson) => {
    if (activeRoute) map.removeLayer(activeRoute);
    activeRoute = L.geoJSON(geoJson, {
        style: () => ({ color: '#e53935', weight: 4, opacity: 0.9, dashArray: '10, 8', lineCap: 'round' })
    }).addTo(map);
    return activeRoute;
};

const calculateRoute = ([lng2, lat2], destName = '') => {
    selectedRouteCoords   = [lng2, lat2];
    selectedRouteDestName = destName;

    const originLatLng = originMarker.getLatLng();
    const coords = [originLatLng.lng, originLatLng.lat].join(',') + ';' + [lng2, lat2].join(',');

    fireToast.info('Calculando ruta...');
    router({ coords })
        .then(response => {
            const { routes, code } = response;
            if (code !== 'Ok' || !routes?.length) { fireToast.error('No se pudo calcular la ruta'); return; }
            const { geometry, duration, distance } = routes[0];
            const route = drawRoute(geometry);
            map.flyToBounds(route.getBounds(), { padding: [60, 60] });
            const km   = (distance / 1000).toFixed(1);
            const mins = Math.round(duration / 60);
            document.getElementById('routeTitle').textContent = destName || 'Ruta calculada';
            document.getElementById('routeInfo').innerHTML =
                '<strong>Distancia:</strong> ' + km + ' km &nbsp;·&nbsp; <strong>Tiempo estimado:</strong> ' + mins + ' min';
            document.getElementById('routePanel').style.display = 'block';
            fireToast.success('Ruta: ' + km + ' km · ' + mins + ' min');
        })
        .catch(() => fireToast.error('Error al conectar con el router'));
};

// Mover el marcador de origen programáticamente y volar al lugar
window._cabaSetOrigin = (lat, lng, label) => {
    originMarker.setLatLng([lat, lng]);
    map.flyTo([lat, lng], 16, { animate: true, duration: 1.2 });
    fireToast.success('Origen: ' + (label || 'ubicación seleccionada'));
    if (activeRoute && selectedRouteCoords) calculateRoute(selectedRouteCoords, selectedRouteDestName);
};

window._cabaSetRoute = (lng, lat, name) => {
    map.closePopup();
    calculateRoute([lng, lat], name);
};

// ============================================
// HOSPITALES
// ============================================
const hospitalIcon = (guardia) => L.icon({
    iconUrl:     hospitalImg,
    iconSize:    [26, 26],
    iconAnchor:  [13, 13],
    popupAnchor: [0, -15],
    className:   guardia ? 'icon-guardia-24h' : 'icon-sin-guardia',
});

const hospitalesCluster = L.featureGroup();

hospitalesGeoJSON.features.forEach(feature => {
    const { nombre, tipo, direccion, telefono, guardia_24h } = feature.properties;
    const [lng, lat] = feature.geometry.coordinates;
    const marker = L.marker([lat, lng], { icon: hospitalIcon(guardia_24h) });
    const badgeColor = guardia_24h ? '#c62828' : '#999';
    const badgeText  = guardia_24h ? 'Guardia 24 h' : 'Sin guardia 24 h';
    marker.bindPopup(
        '<div class="popup-title" style="color:#e53935">H — ' + nombre + '</div>' +
        '<div class="popup-body">' +
        '<span class="popup-badge" style="background:' + badgeColor + '22;color:' + badgeColor + ';border:1px solid ' + badgeColor + '55;">' + badgeText + '</span>' +
        '<span class="popup-badge" style="background:#33333322;color:#aaa;border:1px solid #55555555;margin-left:4px;">' + tipo + '</span>' +
        '<br><br><i class="fas fa-map-marker-alt" style="color:#8b949e;margin-right:5px;font-size:.8rem"></i>' + direccion +
        '<br><i class="fas fa-phone" style="color:#8b949e;margin-right:5px;font-size:.8rem"></i>' + telefono +
        '<button class="popup-route-btn" onclick="window._cabaSetRoute(' + lng + ',' + lat + ',\'' + nombre.replace(/'/g,"\\'") + '\')"><i class="fas fa-route"></i> Trazar ruta aquí</button>' +
        '</div>', { maxWidth: 250 }
    );
    hospitalesCluster.addLayer(marker);
});
hospitalesCluster.addTo(map);

// ============================================
// FARMACIAS
// ============================================
const farmaciaIcon = (horario) => L.icon({
    iconUrl:     farmaciaImg,
    iconSize:    [24, 24],
    iconAnchor:  [12, 12],
    popupAnchor: [0, -14],
    className:   'icon-farmacia-' + horario,
});

const farmaciasCluster = L.featureGroup();

const horarioLabel  = { '24hs': '24 horas', 'diurna': 'Horario diurno', 'turno': 'De turno' };
const horarioColors = { '24hs': '#2e7d32',  'diurna': '#1565c0',        'turno': '#e65100' };

farmaciasGeoJSON.features.forEach(feature => {
    const { nombre, direccion, telefono, horario_tipo } = feature.properties;
    const [lng, lat] = feature.geometry.coordinates;
    const color = horarioColors[horario_tipo] || '#555';
    const marker = L.marker([lat, lng], { icon: farmaciaIcon(horario_tipo) });
    marker.bindPopup(
        '<div class="popup-title" style="color:' + color + '">Rx — ' + nombre + '</div>' +
        '<div class="popup-body">' +
        '<span class="popup-badge" style="background:' + color + '22;color:' + color + ';border:1px solid ' + color + '55;">' + (horarioLabel[horario_tipo] || horario_tipo) + '</span>' +
        '<br><br><i class="fas fa-map-marker-alt" style="color:#8b949e;margin-right:5px;font-size:.8rem"></i>' + direccion +
        '<br><i class="fas fa-phone" style="color:#8b949e;margin-right:5px;font-size:.8rem"></i>' + telefono +
        '<button class="popup-route-btn" onclick="window._cabaSetRoute(' + lng + ',' + lat + ',\'' + nombre.replace(/'/g,"\\'") + '\')"><i class="fas fa-route"></i> Trazar ruta aquí</button>' +
        '</div>', { maxWidth: 250 }
    );
    farmaciasCluster.addLayer(marker);
});
farmaciasCluster.addTo(map);

// ============================================
// TOGGLE CAPAS
// ============================================
const layerState = { comunas: true, barrios: true, hospitales: true, farmacias: true };

window._cabaToggleLayer = (layerName) => {
    layerState[layerName] = !layerState[layerName];
    if (layerName === 'comunas' || layerName === 'barrios') {
        layerState[layerName] ? map.addLayer(barriosLayer) : map.removeLayer(barriosLayer);
    } else if (layerName === 'hospitales') {
        layerState.hospitales ? map.addLayer(hospitalesCluster) : map.removeLayer(hospitalesCluster);
    } else if (layerName === 'farmacias') {
        layerState.farmacias ? map.addLayer(farmaciasCluster) : map.removeLayer(farmaciasCluster);
    }
};

// ============================================
// LIMPIAR RUTA
// ============================================
const clearRoute = () => {
    if (activeRoute) { map.removeLayer(activeRoute); activeRoute = null; }
    selectedRouteCoords = null; selectedRouteDestName = '';
    document.getElementById('routePanel').style.display = 'none';
};

// ============================================
// BOTONES
// ============================================
L.easyButton('fas fa-home', () => {
    map.flyToBounds(CABA_BOUNDS, { padding: [20, 20] });
    fireToast.info('Vista inicial CABA');
}, 'Volver a CABA').addTo(map);

L.easyButton('fas fa-trash-alt', () => {
    clearRoute();
    fireToast.warning('Ruta eliminada');
}, 'Limpiar ruta').addTo(map);

new SimpleMapScreenshoter().addTo(map);

document.getElementById('cancelRoute').addEventListener('click', clearRoute);

// ============================================
// BUFFER DE PROXIMIDAD — farmacias en 1 km
// ============================================
let bufferCircle   = null;
let bufferMarkers  = [];

// Radio en metros configurable desde el panel
let bufferRadius = 1000;

// Haversine — distancia en metros entre dos [lat,lng]
const haversine = (lat1, lng1, lat2, lng2) => {
    const R = 6371000;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat/2)**2 +
              Math.cos(lat1 * Math.PI/180) * Math.cos(lat2 * Math.PI/180) * Math.sin(dLng/2)**2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
};

const clearBuffer = () => {
    if (bufferCircle)  { map.removeLayer(bufferCircle);  bufferCircle  = null; }
    bufferMarkers.forEach(m => map.removeLayer(m));
    bufferMarkers = [];
    document.getElementById('bufferResult').style.display = 'none';
};

window._cabaRunBuffer = () => {
    clearBuffer();

    const { lat, lng } = originMarker.getLatLng();
    // Leer radio del botón activo en el panel
    const activeBtn = document.querySelector('.buf-opt.active');
    if (activeBtn) bufferRadius = parseInt(activeBtn.dataset.m);
    const radio = bufferRadius;

    // Dibujar círculo
    bufferCircle = L.circle([lat, lng], {
        radius:      radio,
        color:       '#e91e8c',
        weight:      2,
        opacity:     0.85,
        fillColor:   '#e91e8c',
        fillOpacity: 0.06,
        dashArray:   '6 4',
    }).addTo(map);

    // Filtrar farmacias dentro del radio
    const dentro = farmaciasGeoJSON.features.filter(f => {
        const [flng, flat] = f.geometry.coordinates;
        return haversine(lat, lng, flat, flng) <= radio;
    });

    // Resaltar con anillo exterior
    dentro.forEach(f => {
        const [flng, flat] = f.geometry.coordinates;
        const ring = L.circleMarker([flat, flng], {
            radius:      14,
            color:       '#58a6ff',
            weight:      2,
            opacity:     0.9,
            fillColor:   '#58a6ff',
            fillOpacity: 0.15,
        }).addTo(map);
        bufferMarkers.push(ring);
    });

    // Contar por tipo
    const cnt24  = dentro.filter(f => f.properties.horario_tipo === '24hs').length;
    const cntDiu = dentro.filter(f => f.properties.horario_tipo === 'diurna').length;
    const cntTur = dentro.filter(f => f.properties.horario_tipo === 'turno').length;

    // Mostrar resultado
    const res = document.getElementById('bufferResult');
    const km  = (radio / 1000).toFixed(1);
    res.style.display = 'block';
    res.innerHTML =
        '<div class="buf-title"><i class="fas fa-circle-notch"></i> Radio ' + km + ' km — ' + dentro.length + ' farmacia' + (dentro.length !== 1 ? 's' : '') + '</div>' +
        '<div class="buf-rows">' +
        '<div class="buf-row"><span class="buf-dot buf-green"></span> 24 horas: <strong>' + cnt24  + '</strong></div>' +
        '<div class="buf-row"><span class="buf-dot buf-blue"></span>  Diurna:   <strong>' + cntDiu + '</strong></div>' +
        '<div class="buf-row"><span class="buf-dot buf-orange"></span> De turno: <strong>' + cntTur + '</strong></div>' +
        '</div>' +
        '<button class="buf-clear" onclick="clearBuffer()"><i class="fas fa-times"></i> Limpiar</button>';

    map.fitBounds(bufferCircle.getBounds(), { padding: [40, 40] });
    fireToast.success(dentro.length + ' farmacia' + (dentro.length !== 1 ? 's' : '') + ' en ' + km + ' km');
};

// Exponer clearBuffer globalmente
window.clearBuffer = clearBuffer;

export { clearRoute };