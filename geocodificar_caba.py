"""
GEOCODIFICADOR CABA — Hospitales y Farmacias
Corre este script desde PowerShell:
    python geocodificar_caba.py

Requiere: pip install requests
Genera: geojson-data-CORREGIDO.js listo para reemplazar el original
"""

import requests
import time
import json
import re
import os

# ============================================================
# RUTA AL ARCHIVO FUENTE — ajustá si es diferente
# ============================================================
GEOJSON_PATH = r"C:\LEAFLET MAPAS INTERACTIVOS\SECCION 11\src\js\geojson-data.js"
OUTPUT_PATH  = r"C:\LEAFLET MAPAS INTERACTIVOS\SECCION 11\src\js\geojson-data-CORREGIDO.js"

# ============================================================
# DIRECCIONES A GEOCODIFICAR
# ============================================================
hospitales = [
    ("H. Argerich",        "Pi y Margall 750, Buenos Aires, Argentina"),
    ("H. Durand",          "Diaz Velez 5044, Buenos Aires, Argentina"),
    ("H. Fernández",       "Cervino 3356, Buenos Aires, Argentina"),
    ("H. Grierson",        "Fernandez de la Cruz 4402, Buenos Aires, Argentina"),
    ("H. Penna",           "Pedro Chutro 3380, Buenos Aires, Argentina"),
    ("H. Piñero",          "Varela 1301, Buenos Aires, Argentina"),
    ("H. Pirovano",        "Monroe 3555, Buenos Aires, Argentina"),
    ("H. Ramos Mejía",     "Urquiza 609, Buenos Aires, Argentina"),
    ("H. Rivadavia",       "Las Heras 2670, Buenos Aires, Argentina"),
    ("H. Santojanni",      "Pilar 950, Buenos Aires, Argentina"),
    ("H. Tornú",           "Combatientes de Malvinas 3002, Buenos Aires, Argentina"),
    ("H. Vélez Sársfield", "Lope de Vega 1485, Buenos Aires, Argentina"),
    ("H. Zubizarreta",     "Nueva York 3952, Buenos Aires, Argentina"),
    ("H. Álvarez",         "Aranguren 2701, Buenos Aires, Argentina"),
    ("H. Muñiz",           "Uspallata 2272, Buenos Aires, Argentina"),
    ("H. Garrahan",        "Combate de los Pozos 1881, Buenos Aires, Argentina"),
    ("H. Elizalde",        "Montes de Oca 40, Buenos Aires, Argentina"),
    ("H. Gutiérrez",       "Gallo 1330, Buenos Aires, Argentina"),
    ("H. Sardá",           "Esteban de Luca 2151, Buenos Aires, Argentina"),
    ("H. Borda",           "Ramon Carrillo 375, Buenos Aires, Argentina"),
    ("H. Moyano",          "Brandsen 2570, Buenos Aires, Argentina"),
    ("H. Tobar García",    "Ramon Carrillo 315, Buenos Aires, Argentina"),
    ("H. Udaondo",         "Caseros 2061, Buenos Aires, Argentina"),
    ("H. Curie",           "Patricias Argentinas 750, Buenos Aires, Argentina"),
    ("H. Lagleyze",        "Juan B Justo 4151, Buenos Aires, Argentina"),
    ("H. Santa Lucía",     "San Juan 2021, Buenos Aires, Argentina"),
    ("H. Ferrer",          "Finochietto 849, Buenos Aires, Argentina"),
    ("H. De Clínicas",     "Cordoba 2351, Buenos Aires, Argentina"),
    ("H. Quemados",        "Pedro Goyena 369, Buenos Aires, Argentina"),
    ("H. Rocca",           "Segurola 1949, Buenos Aires, Argentina"),
]

farmacias = [
    ("Farmacia del Centro",          "Florida 343, Buenos Aires, Argentina"),
    ("Farmacia Corrientes",          "Corrientes 1600, Buenos Aires, Argentina"),
    ("Farmacia Congreso",            "Rivadavia 1695, Buenos Aires, Argentina"),
    ("Farmacia Palermo 24h",         "Santa Fe 3333, Buenos Aires, Argentina"),
    ("Farmacia Thames",              "Thames 1702, Buenos Aires, Argentina"),
    ("Farmacia Coronel Diaz",        "Coronel Diaz 1875, Buenos Aires, Argentina"),
    ("Farmacia Recoleta 24h",        "Santa Fe 2000, Buenos Aires, Argentina"),
    ("Farmacia Las Heras",           "Las Heras 3100, Buenos Aires, Argentina"),
    ("Farmacia Junín",               "Junin 1155, Buenos Aires, Argentina"),
    ("Farmacia Cabildo 24h",         "Cabildo 2235, Buenos Aires, Argentina"),
    ("Farmacia Juramento",           "Juramento 2368, Buenos Aires, Argentina"),
    ("Farmacia Monroe Belgrano",     "Monroe 2080, Buenos Aires, Argentina"),
    ("Farmacia Caballito 24h",       "Rivadavia 4900, Buenos Aires, Argentina"),
    ("Farmacia Acoyte",              "Acoyte 350, Buenos Aires, Argentina"),
    ("Farmacia Centenario",          "Gaona 1820, Buenos Aires, Argentina"),
    ("Farmacia Corrientes 24h",      "Corrientes 4010, Buenos Aires, Argentina"),
    ("Farmacia Boedo",               "Boedo 800, Buenos Aires, Argentina"),
    ("Farmacia San Juan",            "San Juan 3502, Buenos Aires, Argentina"),
    ("Farmacia Flores 24h",          "Rivadavia 7250, Buenos Aires, Argentina"),
    ("Farmacia Directorio",          "Directorio 1238, Buenos Aires, Argentina"),
    ("Farmacia Defensa",             "Defensa 860, Buenos Aires, Argentina"),
    ("Farmacia Constitución 24h",    "Lima 1040, Buenos Aires, Argentina"),
    ("Farmacia Once 24h",            "Corrientes 2850, Buenos Aires, Argentina"),
    ("Farmacia Pueyrredón",          "Pueyrredon 560, Buenos Aires, Argentina"),
    ("Farmacia Triunvirato 24h",     "Triunvirato 4600, Buenos Aires, Argentina"),
    ("Farmacia Monroe Urquiza",      "Monroe 3100, Buenos Aires, Argentina"),
    ("Farmacia Libertador",          "Libertador 6850, Buenos Aires, Argentina"),
    ("Farmacia Saavedra",            "Balbin 4200, Buenos Aires, Argentina"),
    ("Farmacia Barracas 24h",        "Montes de Oca 842, Buenos Aires, Argentina"),
    ("Farmacia La Boca",             "Almirante Brown 680, Buenos Aires, Argentina"),
    ("Farmacia Devoto 24h",          "Avellaneda 3250, Buenos Aires, Argentina"),
    ("Farmacia Nazca",               "Nazca 1435, Buenos Aires, Argentina"),
    ("Farmacia Liniers 24h",         "Rivadavia 11250, Buenos Aires, Argentina"),
    ("Farmacia Mataderos",           "de los Corrales 6920, Buenos Aires, Argentina"),
    ("Farmacia Corrientes Chacarita","Corrientes 6200, Buenos Aires, Argentina"),
    ("Farmacia Colegiales",          "Dorrego 1650, Buenos Aires, Argentina"),
    ("Farmacia Villa Crespo",        "Corrientes 5200, Buenos Aires, Argentina"),
    ("Farmacia Puerto Madero",       "Alicia Moreau de Justo 1198, Buenos Aires, Argentina"),
    ("Farmacia Lugano 24h",          "Riestra 2700, Buenos Aires, Argentina"),
    ("Farmacia Parque Patricios",    "Caseros 3200, Buenos Aires, Argentina"),
]

# ============================================================
# GEOCODIFICACIÓN
# ============================================================
def geocode(nombre, direccion):
    url = "https://nominatim.openstreetmap.org/search"
    params = {
        "q": direccion,
        "format": "json",
        "limit": 1,
        "countrycodes": "ar",
        "viewbox": "-58.534,-34.527,-58.335,-34.708",
        "bounded": 1,
    }
    headers = {"User-Agent": "CABA-Salud-GeoFly/1.0 geocoder"}
    try:
        r = requests.get(url, params=params, headers=headers, timeout=10)
        r.raise_for_status()
        data = r.json()
        if data:
            lon = round(float(data[0]["lon"]), 6)
            lat = round(float(data[0]["lat"]), 6)
            return lon, lat
        else:
            print(f"  ⚠️  Sin resultado: {nombre} — {direccion}")
    except Exception as e:
        print(f"  ❌ Error {nombre}: {e}")
    return None, None

# ============================================================
# MAIN
# ============================================================
print("=" * 60)
print("GEOCODIFICADOR CABA — Hospitales y Farmacias")
print("=" * 60)

coords = {}

print("\n--- HOSPITALES ---")
for nombre, dir_ in hospitales:
    lon, lat = geocode(nombre, dir_)
    if lon:
        coords[nombre] = [lon, lat]
        print(f"  ✅ {nombre:30s} [{lon}, {lat}]")
    else:
        print(f"  ❌ {nombre:30s} SIN COORDENADA")
    time.sleep(1.2)

print("\n--- FARMACIAS ---")
for nombre, dir_ in farmacias:
    lon, lat = geocode(nombre, dir_)
    if lon:
        coords[nombre] = [lon, lat]
        print(f"  ✅ {nombre:35s} [{lon}, {lat}]")
    else:
        print(f"  ❌ {nombre:35s} SIN COORDENADA")
    time.sleep(1.2)

# ============================================================
# PARCHEAR EL ARCHIVO JS
# ============================================================
print("\n--- PARCHEANDO geojson-data.js ---")

with open(GEOJSON_PATH, "r", encoding="utf-8") as f:
    content = f.read()

def patch_geojson(content, coords, var_name):
    pattern = rf"export const {var_name} = ({{.*?}});"
    match = re.search(pattern, content, re.DOTALL)
    if not match:
        print(f"  ❌ No encontré {var_name}")
        return content, 0

    geojson = json.loads(match.group(1))
    fixed = 0
    for feature in geojson["features"]:
        nombre = feature["properties"]["nombre"]
        if nombre in coords:
            feature["geometry"]["coordinates"] = coords[nombre]
            fixed += 1

    new_json = json.dumps(geojson, ensure_ascii=False, separators=(",", ":"))
    new_content = content[:match.start(1)] + new_json + content[match.end(1):]
    return new_content, fixed

content, n1 = patch_geojson(content, coords, "hospitalesGeoJSON")
content, n2 = patch_geojson(content, coords, "farmaciasGeoJSON")

with open(OUTPUT_PATH, "w", encoding="utf-8") as f:
    f.write(content)

print(f"  ✅ Hospitales corregidos: {n1}")
print(f"  ✅ Farmacias corregidas : {n2}")
print(f"\n  Archivo generado:\n  {OUTPUT_PATH}")
print()
print("=" * 60)
print("SIGUIENTE PASO:")
print("  Renombrá geojson-data-CORREGIDO.js → geojson-data.js")
print("  Luego corré: npx webpack")
print("=" * 60)
