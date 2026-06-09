// ============================================
// index.js — Entry point CABA Salud
// DEN · GeoFly
// ============================================
import './styles.css';
import '../node_modules/bootstrap/dist/css/bootstrap.min.css';
import { clearRoute } from './js/map.js';

// ============================================
// FILTROS — botones header + checkboxes panel
// ============================================
// Botones del header
document.querySelectorAll('.layer-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        btn.classList.toggle('active');
        // Sincronizar checkbox del panel
        const cb = document.querySelector('.layer-panel-body input[data-layer="' + btn.dataset.layer + '"]');
        if (cb) cb.checked = btn.classList.contains('active');
        window._cabaToggleLayer(btn.dataset.layer);
    });
});

// Checkboxes del panel lateral
document.querySelectorAll('.layer-panel-body input[type="checkbox"]').forEach(cb => {
    cb.addEventListener('change', () => {
        const layer = cb.dataset.layer;
        // Sincronizar botón del header
        const btn = document.querySelector('.layer-btn[data-layer="' + layer + '"]');
        if (btn) btn.classList.toggle('active', cb.checked);
        window._cabaToggleLayer(layer);
    });
});

// ============================================
// PANEL LATERAL COLAPSABLE
// ============================================
const layerPanel       = document.getElementById('layerPanel');
const layerPanelToggle = document.getElementById('layerPanelToggle');
const layerPanelChevron= document.getElementById('layerPanelChevron');

layerPanelToggle.addEventListener('click', () => {
    layerPanel.classList.toggle('collapsed');
    layerPanelChevron.style.transform = layerPanel.classList.contains('collapsed')
        ? 'rotate(180deg)' : 'rotate(0deg)';
});

// ============================================
// LOADING
// ============================================
window.addEventListener('load', () => {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) {
        setTimeout(() => {
            overlay.style.opacity = '0';
            overlay.style.transition = 'opacity 0.5s';
            setTimeout(() => overlay.remove(), 500);
        }, 800);
    }
});

// ============================================
// BUSCADOR DE ORIGEN — Nominatim
// ============================================
const originInput       = document.getElementById('originInput');
const originGoBtn       = document.getElementById('originGoBtn');
const originSuggestions = document.getElementById('originSuggestions');

let nominatimTimer = null;

const searchOrigin = (query) => {
    if (!query || query.length < 3) { originSuggestions.style.display = 'none'; return; }
    clearTimeout(nominatimTimer);
    nominatimTimer = setTimeout(() => {
        const params = new URLSearchParams({
            q: query + ', Buenos Aires, Argentina',
            format: 'geojson',
            limit: 6,
            addressdetails: 1,
            viewbox: '-58.5316,-34.5271,-58.3351,-34.7053',
            bounded: 1,
            'accept-language': 'es',
        });
        fetch('https://nominatim.openstreetmap.org/search?' + params, {
            headers: { 'Accept-Language': 'es' }
        })
        .then(r => r.json())
        .then(data => {
            const features = data.features || [];
            if (!features.length) { originSuggestions.style.display = 'none'; return; }

            originSuggestions.innerHTML = features.map((f, i) => {
                const name = f.properties.display_name;
                const short = name.split(',').slice(0, 2).join(', ');
                const [lng, lat] = f.geometry.coordinates;
                return '<div class="suggestion-item" data-lat="' + lat + '" data-lng="' + lng + '" data-name="' + short.replace(/"/g, '&quot;') + '">' +
                       '<i class="fas fa-map-marker-alt"></i><span>' + short + '</span></div>';
            }).join('');
            originSuggestions.style.display = 'block';

            originSuggestions.querySelectorAll('.suggestion-item').forEach(item => {
                item.addEventListener('click', () => {
                    const lat  = parseFloat(item.dataset.lat);
                    const lng  = parseFloat(item.dataset.lng);
                    const name = item.dataset.name;
                    originInput.value = name;
                    originSuggestions.style.display = 'none';
                    window._cabaSetOrigin(lat, lng, name);
                });
            });
        })
        .catch(() => { originSuggestions.style.display = 'none'; });
    }, 350); // debounce 350ms
};

const runOriginSearch = () => {
    const q = originInput.value.trim();
    if (!q) return;
    searchOrigin(q);
};

originInput.addEventListener('input', (e) => searchOrigin(e.target.value));
originInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') runOriginSearch();
    if (e.key === 'Escape') originSuggestions.style.display = 'none';
});
originGoBtn.addEventListener('click', runOriginSearch);

document.addEventListener('click', (e) => {
    if (!e.target.closest('.origin-search-wrapper')) {
        originSuggestions.style.display = 'none';
    }
});

// ============================================
// PANEL BUFFER — radio configurable
// ============================================
let bufferRadiusValue = 1000;

document.querySelectorAll('.buf-opt').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.buf-opt').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        bufferRadiusValue = parseInt(btn.dataset.m);
        // Sincronizar con map.js
        window.bufferRadius = bufferRadiusValue;
    });
});