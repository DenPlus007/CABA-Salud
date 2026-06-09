// ============================================
// geocoder.js — Geocoder y Router SIN TOKEN
// Usa Nominatim (OSM) + OSRM — 100% gratuito
// CABA GeoApp · DEN · GeoFly
// ============================================

export const CABA_CENTER = [-34.6037, -58.3816];
export const CABA_ZOOM   = 13;

// Bounding box de CABA: sur,oeste,norte,este (formato Nominatim viewbox: minLng,maxLat,maxLng,minLat)
const CABA_VIEWBOX = '-58.5316,-34.5271,-58.3351,-34.7053'; // oeste,norte,este,sur

/**
 * Geocoder con Nominatim (OpenStreetMap)
 * Docs: https://nominatim.org/release-docs/develop/api/Search/
 */
export const geocoder = ({ keyword, limit = 10 }) => {
    const params = new URLSearchParams({
        q: `${keyword}, Buenos Aires, Argentina`,
        format: 'geojson',
        limit,
        addressdetails: 1,
        extratags: 1,
        namedetails: 1,
        viewbox: CABA_VIEWBOX,
        bounded: 1,
        'accept-language': 'es',
    });

    const url = `https://nominatim.openstreetmap.org/search?${params}`;
    return fetch(url, {
        headers: { 'Accept-Language': 'es' }
    }).then(r => r.json()).then(geojson => {
        // Adaptar respuesta al formato que espera map.js
        const features = (geojson.features || []).map(f => {
            const [lng, lat] = f.geometry.coordinates;
            const name = f.properties.namedetails?.name
                      || f.properties.display_name?.split(',')[0]
                      || keyword;
            return {
                center: [lng, lat],
                place_name_es: f.properties.display_name,
                text_es: name,
                // Para compatibilidad con sidebar
                type: f.properties.type,
            };
        });
        return { features };
    });
};

/**
 * Router con OSRM (Open Source Routing Machine)
 * Docs: http://project-osrm.org/docs/v5.24.0/api/
 */
export const router = ({ coords }) => {
    // coords viene como "lng1,lat1;lng2,lat2"
    const url = `https://router.project-osrm.org/route/v1/driving/${coords}?overview=full&geometries=geojson&steps=true`;
    return fetch(url)
        .then(r => r.json())
        .then(data => ({
            // Adaptar al formato Mapbox que espera map.js
            code: data.code === 'Ok' ? 'Ok' : 'Error',
            routes: (data.routes || []).map(route => ({
                geometry: route.geometry,
                duration: route.duration,
                distance: route.distance,
            }))
        }));
};
