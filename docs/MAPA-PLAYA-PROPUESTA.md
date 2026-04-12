# Propuesta de Mapa v2: Playa del Carmen — 5ta Avenida y Alrededores

> **Decisiones de Felipe (v2):**
> - Cada zona tiene un % de terrenos vacíos y un % de edificios existentes según desarrollo real
> - Playacar es jugable (con restricciones HOA)
> - Mayakoba/Corasol queda fuera — esta fase es 5ta Av y alrededores
> - Precios deben ser editables desde tabla importable/exportable en backend
> - Zona del muelle/ferry se desarrolla como mecánica de juego

## Orientación del Mapa

```
                    NORTE (Colosio / Coco Beach / Xcalacoco)
                         ↑
    OESTE (Hwy 307) ←   ·   → ESTE (Playa / Mar Caribe)
                         ↓
                    SUR (Playacar)
```

**Grid:** 40 columnas × 32 filas
- Columnas = eje oeste-este (carretera → mar)
- Filas = eje norte-sur (Xcalacoco → Playacar)

---

## 1. Zonas West → East (columnas)

### Col 0-5: Zona Ejidal / CTM / Misión las Flores
- **Tipo:** Residencial popular
- **Colonias incluidas:** Ejidal, CTM, Misión las Flores, Villas del Sol, Bosque Real
- **% Desarrollado:** ~75% (casas de 1-2 pisos, pocas vacantes)
- **% Vacío:** ~25% (lotes dispersos)
- **Perfil:** Familias locales, trabajadores turismo
- **Rental yield:** 5-7% (renta larga)
- **En el juego:** Barato, estable, buen ROI largo plazo

### Col 6-9: Carretera Federal 307 + Franja Comercial
- **Col 7-8:** Carretera (road, no construible)
- **Col 6, 9:** Plazas comerciales, supermercados, gasolineras
- **% Desarrollado:** ~60% (plazas existentes)
- **% Vacío:** ~40% (lotes comerciales disponibles)
- **En el juego:** Comercio estable, no afectado por temporada turística

### Col 10-13: Centro / La Guadalupana / Forjadores
- **Tipo:** Uso mixto, comercio local + vivienda
- **Colonias incluidas:** Centro, La Guadalupana, Forjadores, Nuevo Centro Urbano
- **% Desarrollado:** ~85% (muy consolidado)
- **% Vacío:** ~15% (pocos lotes, caros)
- **Perfil:** Mezcla local/expat, Airbnb creciente
- **Rental yield:** 7-9%

### Col 14-17: Gonzalo Guerrero / Luis Donaldo Colosio (poniente)
- **Tipo:** Residencial trendy, street art, cafés, colivings
- **Colonias incluidas:** Gonzalo Guerrero, parte oeste de Colosio
- **% Desarrollado:** ~70% (condos medianos, casas reconvertidas)
- **% Vacío:** ~30% (oportunidades de desarrollo vertical)
- **Perfil:** Nómadas digitales, expats, inversionistas Airbnb
- **Rental yield:** 8-10% (Airbnb corto plazo)

### Col 18-21: Zazil-Ha / Coco Beach inland
- **Tipo:** Residencial medio-alto, vertical emergente
- **Colonias incluidas:** Zazil-Ha, parte de Coco Beach, zona Diamante
- **% Desarrollado:** ~55% (desarrollos nuevos en construcción)
- **% Vacío:** ~45% (zona en plena expansión)
- **Perfil:** Inversionistas, compradores de preventa
- **Rental yield:** 8-11%

### Col 22-25: Corredor 5ta Avenida
- **Col 22-23:** Comercios/restaurantes lado poniente de 5ta
- **Col 24:** 5ta Avenida peatonal (road especial, no construible)
- **Col 25:** Comercios/restaurantes lado oriente de 5ta
- **% Desarrollado:** ~90% (casi todo ocupado)
- **% Vacío:** ~10% (solo algunos locales entre calles)
- **Perfil:** Restaurantes, tiendas de marca, experiencias turísticas
- **Rental yield:** 10-15% en alta, muy volátil

### Col 26-29: Zona Hotelera / Beach Clubs / Xcalacoco
- **Col 26-27:** Resorts, boutique hotels, condohoteles
- **Col 28:** Beach clubs (Mamitas, Kool, Lido, etc.)
- **Col 29:** Playa/arena (no construible, decorativo)
- **% Desarrollado:** ~65% (hoteles existentes + proyectos como Distrito Xcalacoco)
- **% Vacío:** ~35% (frentes de playa disponibles en zona norte)
- **Rental yield:** 8-12% (ocupación ~55%)

### Col 30-39: Mar Caribe
- Agua (tiles decorativos, no construible)

---

## 2. Zonas North → South (filas)

### Filas 0-6: Sector Xcalacoco / Coco Beach / Colosio Norte
- **Carácter:** Emergente premium, yoga, wellness, street art
- **Colonias:** Luis Donaldo Colosio (norte), Xcalacoco, Coco Beach
- **Multiplier sector:** ×1.1 (zona en alza acelerada)
- **% Desarrollado:** ~50% (muchos proyectos nuevos, terrenos disponibles)
- **Desarrollo tipo:** Condos boutique (Distrito Xcalacoco ~$211K-$529K USD)
- **Eventos con más efecto:** "Boom nómadas digitales", "Festival wellness"

### Filas 7-8: Calle 38 (vía transversal)
- Road tiles east-west

### Filas 9-14: Sector Gonzalo Guerrero / Centro
- **Carácter:** Corazón consolidado de la ciudad
- **Colonias:** Gonzalo Guerrero, Centro, La Guadalupana, Fundadores
- **Multiplier sector:** ×1.0 (base, referencia)
- **% Desarrollado:** ~80%
- **Eventos con más efecto:** "Festival BPM", "Temporada alta récord"

### Filas 15-16: Avenida Constituyentes (vía transversal principal)
- Road tiles east-west (divide 5ta norte/sur)
- **Nota:** Constituyentes es la arteria principal — cruza de Hwy 307 a la playa

### Filas 17-22: Sector Sur Centro / Zona Muelle del Ferry
- **Carácter:** Turístico consolidado, gateway a Cozumel
- **Colonias:** Centro sur, zona muelle fiscal
- **Multiplier sector:** ×1.05
- **% Desarrollado:** ~85% (zona muy consolidada)
- **Zona especial Muelle (col 26-28, filas 19-21):**
  - Terminal de ferry (tile especial, no construible)
  - Genera flujo turístico: propiedades adyacentes +15% demanda
  - Ampliación en curso (forma T) para recibir cruceros
  - Mecánica: si el jugador invierte en infraestructura cercana, sube flujo
- **Eventos con más efecto:** "Nueva ruta ferry", "Llegada cruceros"

### Filas 23-24: Acceso a Playacar (vía)
- Road tiles east-west (entrada a comunidad cerrada)

### Filas 25-31: Sector Playacar
- **Carácter:** Comunidad cerrada, lujo, golf, all-inclusive
- **Playacar Fase I (filas 25-27):** Casas de lujo, mansiones
- **Playacar Fase II (filas 28-31):** Condos, campo de golf, resorts AI
- **Multiplier sector:** ×1.3 (premium)
- **% Desarrollado:** ~70% (Fase I muy consolidada, Fase II en expansión)
- **Restricción HOA:** Renta corta limitada → yield 5-6% vs 10%+ en GG
- **En el juego:** Alto valor patrimonial, estable, baja liquidez

---

## 3. Tabla de Datos — Formato Editable

Todos los datos de zonas se cargan desde esta tabla. El juego lee este archivo
y genera las propiedades. Para editar precios/yields, solo se modifica esta tabla.

**Archivo:** `src/data/scenarios/playa-del-carmen.json`

```json
{
  "scenario": {
    "id": "playa-del-carmen-5ta",
    "name": "Playa del Carmen — 5ta Avenida",
    "description": "El corazón turístico de la Riviera Maya",
    "currency": "MXN",
    "mapCols": 40,
    "mapRows": 32
  },
  "zones": [
    {
      "id": "ejidal_ctm",
      "name": "Ejidal / CTM",
      "type": "residential",
      "colRange": [0, 5],
      "color": "#7a8b6e",
      "developedPct": 75,
      "priceRange": { "land": 800000, "residential": 2500000, "commercial": 3000000 },
      "rentalYield": { "longTerm": 0.06, "shortTerm": 0.04 },
      "sectorMultipliers": {
        "xcalacoco": 1.0,
        "centro": 1.0,
        "sur_muelle": 1.0,
        "playacar": 0
      }
    },
    {
      "id": "highway_307",
      "name": "Carretera Federal 307",
      "type": "road",
      "colRange": [7, 8],
      "color": "#555555",
      "buildable": false
    },
    {
      "id": "highway_commercial",
      "name": "Franja Comercial Hwy 307",
      "type": "commercial",
      "colRange": [6, 6],
      "colRangeAlt": [9, 9],
      "color": "#8a7a5a",
      "developedPct": 60,
      "priceRange": { "land": 2000000, "commercial": 4000000 },
      "rentalYield": { "longTerm": 0.07, "shortTerm": 0.05 }
    },
    {
      "id": "centro",
      "name": "Centro / La Guadalupana",
      "type": "mixed",
      "colRange": [10, 13],
      "color": "#6b7a8a",
      "developedPct": 85,
      "priceRange": { "land": 2000000, "residential": 4500000, "commercial": 5000000 },
      "rentalYield": { "longTerm": 0.07, "shortTerm": 0.08 }
    },
    {
      "id": "gonzalo_guerrero",
      "name": "Gonzalo Guerrero",
      "type": "mixed",
      "colRange": [14, 17],
      "color": "#9a7b6a",
      "developedPct": 70,
      "priceRange": { "land": 3000000, "residential": 5500000, "commercial": 6000000 },
      "rentalYield": { "longTerm": 0.06, "shortTerm": 0.10 }
    },
    {
      "id": "zazil_ha",
      "name": "Zazil-Ha / Coco Beach",
      "type": "mixed",
      "colRange": [18, 21],
      "color": "#7a9a8a",
      "developedPct": 55,
      "priceRange": { "land": 4000000, "residential": 6500000, "commercial": 7000000, "hotel": 10000000 },
      "rentalYield": { "longTerm": 0.07, "shortTerm": 0.10 }
    },
    {
      "id": "quinta_avenida_west",
      "name": "5ta Avenida (poniente)",
      "type": "commercial",
      "colRange": [22, 23],
      "color": "#d4a843",
      "developedPct": 90,
      "priceRange": { "commercial": 12000000 },
      "rentalYield": { "longTerm": 0.08, "shortTerm": 0.14 }
    },
    {
      "id": "quinta_avenida",
      "name": "5ta Avenida (peatonal)",
      "type": "road_special",
      "colRange": [24, 24],
      "color": "#f0d080",
      "buildable": false
    },
    {
      "id": "quinta_avenida_east",
      "name": "5ta Avenida (oriente)",
      "type": "commercial",
      "colRange": [25, 25],
      "color": "#d4a843",
      "developedPct": 90,
      "priceRange": { "commercial": 15000000 },
      "rentalYield": { "longTerm": 0.08, "shortTerm": 0.14 }
    },
    {
      "id": "zona_hotelera",
      "name": "Zona Hotelera / Beach Clubs",
      "type": "hotel",
      "colRange": [26, 27],
      "color": "#4a8ab0",
      "developedPct": 65,
      "priceRange": { "land": 8000000, "hotel": 18000000 },
      "rentalYield": { "longTerm": 0.06, "shortTerm": 0.11 }
    },
    {
      "id": "beach_clubs",
      "name": "Beach Clubs / Playa",
      "type": "beach",
      "colRange": [28, 29],
      "color": "#c2b280",
      "developedPct": 40,
      "priceRange": { "commercial": 20000000 },
      "rentalYield": { "shortTerm": 0.12 }
    },
    {
      "id": "mar_caribe",
      "name": "Mar Caribe",
      "type": "water",
      "colRange": [30, 39],
      "color": "#1a6b8a",
      "buildable": false
    }
  ],
  "sectors": [
    {
      "id": "xcalacoco",
      "name": "Xcalacoco / Coco Beach / Colosio",
      "rowRange": [0, 6],
      "multiplier": 1.1,
      "developedPctOverride": { "zazil_ha": 45, "zona_hotelera": 50 },
      "character": "Emergente premium, wellness, nómadas digitales"
    },
    {
      "id": "calle_38",
      "name": "Calle 38",
      "rowRange": [7, 8],
      "type": "road"
    },
    {
      "id": "centro_gg",
      "name": "Centro / Gonzalo Guerrero",
      "rowRange": [9, 14],
      "multiplier": 1.0,
      "character": "Corazón consolidado, vida nocturna, Airbnb"
    },
    {
      "id": "constituyentes",
      "name": "Av. Constituyentes",
      "rowRange": [15, 16],
      "type": "road"
    },
    {
      "id": "sur_muelle",
      "name": "Sur Centro / Zona Muelle",
      "rowRange": [17, 22],
      "multiplier": 1.05,
      "character": "Turístico consolidado, ferry a Cozumel",
      "specialTiles": [
        {
          "id": "ferry_terminal",
          "name": "Terminal Ferry Cozumel",
          "col": [27, 28],
          "row": [19, 21],
          "type": "infrastructure",
          "buildable": false,
          "demandBonus": 0.15,
          "description": "Terminal Ultramar. Genera flujo turístico a propiedades cercanas."
        }
      ]
    },
    {
      "id": "acceso_playacar",
      "name": "Acceso Playacar",
      "rowRange": [23, 24],
      "type": "road"
    },
    {
      "id": "playacar",
      "name": "Playacar",
      "rowRange": [25, 31],
      "multiplier": 1.3,
      "character": "Comunidad cerrada, lujo, golf, all-inclusive",
      "restrictions": {
        "shortTermRentalAllowed": false,
        "hoaFeePerTurn": 50000,
        "maxFloors": 4
      },
      "developedPctOverride": {
        "centro": 0,
        "gonzalo_guerrero": 0,
        "ejidal_ctm": 0
      },
      "priceOverride": {
        "land": 6000000,
        "residential": 8000000,
        "hotel": 22000000
      }
    }
  ],
  "roads": {
    "horizontal": [
      { "name": "Calle 38", "rows": [7, 8] },
      { "name": "Av. Constituyentes", "rows": [15, 16] },
      { "name": "Acceso Playacar", "rows": [23, 24] }
    ],
    "vertical": [
      { "name": "Carretera Federal 307", "cols": [7, 8] },
      { "name": "5ta Avenida", "cols": [24, 24] }
    ]
  },
  "events": [
    { "id": "sargazo", "title": "Temporada de sargazo", "description": "Sargazo cubre las playas. Turismo costero baja.", "probability": 0.08, "effect": { "type": "zone_value_change", "zones": ["zona_hotelera", "beach_clubs"], "multiplier": 0.90 } },
    { "id": "spring_break", "title": "Spring Break", "description": "Miles de turistas llegan. Zona hotelera y 5ta se benefician.", "probability": 0.06, "effect": { "type": "zone_value_change", "zones": ["zona_hotelera", "quinta_avenida_west", "quinta_avenida_east"], "multiplier": 1.12 } },
    { "id": "nueva_ruta_aerea", "title": "Nueva ruta aérea directa", "description": "Aerolínea anuncia vuelo directo desde Europa.", "probability": 0.05, "effect": { "type": "market_multiplier_bump", "delta": 0.05 } },
    { "id": "huracan", "title": "Huracán categoría 2", "description": "Huracán impacta la costa. Daños y baja demanda temporal.", "probability": 0.04, "effect": { "type": "market_multiplier_bump", "delta": -0.08 } },
    { "id": "regulacion_airbnb", "title": "Regulación de Airbnb", "description": "Nuevas regulaciones limitan rentas cortas en zonas residenciales.", "probability": 0.06, "effect": { "type": "zone_value_change", "zones": ["gonzalo_guerrero", "centro"], "multiplier": 0.93 } },
    { "id": "boom_nomadas", "title": "Boom de nómadas digitales", "description": "Playa se vuelve viral en redes. Colosio y GG suben.", "probability": 0.07, "effect": { "type": "sector_value_change", "sectors": ["xcalacoco", "centro_gg"], "multiplier": 1.08 } },
    { "id": "plaza_comercial_307", "title": "Nuevo centro comercial en 307", "description": "Gran plaza abre junto a la carretera. Zona comercial sube.", "probability": 0.04, "effect": { "type": "zone_value_change", "zones": ["highway_commercial", "ejidal_ctm"], "multiplier": 1.06 } },
    { "id": "festival_bpm", "title": "Festival BPM", "description": "El festival de música electrónica atrae miles de visitantes.", "probability": 0.06, "effect": { "type": "zone_value_change", "zones": ["zona_hotelera", "quinta_avenida_west", "quinta_avenida_east"], "multiplier": 1.10 } },
    { "id": "dolar_sube", "title": "Sube el dólar", "description": "Peso se deprecia. Compradores extranjeros entran al mercado.", "probability": 0.06, "effect": { "type": "market_multiplier_bump", "delta": 0.04 } },
    { "id": "crisis_global", "title": "Crisis económica global", "description": "Recesión internacional. El turismo cae y los hoteles sufren.", "probability": 0.03, "effect": { "type": "market_multiplier_bump", "delta": -0.12 } },
    { "id": "ferry_expansion", "title": "Ampliación del muelle", "description": "El muelle fiscal se amplía para recibir cruceros.", "probability": 0.04, "effect": { "type": "sector_value_change", "sectors": ["sur_muelle"], "multiplier": 1.10 } },
    { "id": "crucero_arriba", "title": "Primer crucero en Playa", "description": "Un crucero atraca en el nuevo muelle. Turismo de crucero llega.", "probability": 0.03, "effect": { "type": "zone_value_change", "zones": ["quinta_avenida_west", "quinta_avenida_east", "zona_hotelera"], "multiplier": 1.08 } },
    { "id": "temporada_alta_record", "title": "Temporada alta récord", "description": "Diciembre rompe récords de ocupación hotelera.", "probability": 0.06, "effect": { "type": "zone_value_change", "zones": ["zona_hotelera", "beach_clubs"], "multiplier": 1.15 } },
    { "id": "escasez_materiales", "title": "Escasez de materiales", "description": "Acero y cemento suben. Construcción se encarece 15%.", "probability": 0.05, "effect": { "type": "construction_cost_change", "multiplier": 1.15 } },
    { "id": "tren_maya", "title": "Estación Tren Maya abre", "description": "La estación conecta Playa con todo el sureste.", "probability": 0.03, "effect": { "type": "market_multiplier_bump", "delta": 0.07 } }
  ]
}
```

---

## 4. % Desarrollo por Zona × Sector (resumen)

| Zona (cols) ↓ / Sector (rows) → | Xcalacoco (0-6) | Centro/GG (9-14) | Sur/Muelle (17-22) | Playacar (25-31) |
|----------------------------------|:-:|:-:|:-:|:-:|
| Ejidal/CTM (0-5) | 70% | 75% | 80% | — |
| Hwy Comercial (6,9) | 50% | 65% | 60% | — |
| Centro (10-13) | 75% | 85% | 85% | — |
| Gonzalo Guerrero (14-17) | 60% | 70% | 75% | — |
| Zazil-Ha (18-21) | 45% | 55% | 60% | — |
| 5ta Avenida (22-25) | 85% | 92% | 90% | — |
| Zona Hotelera (26-28) | 50% | 65% | 70% | 60% |
| Playacar (toda la fila) | — | — | — | 70% |

**Lectura:** "En Zazil-Ha × sector Xcalacoco, el 45% está desarrollado → 55% son lotes vacíos."
Los lotes vacíos se generan aleatoriamente al iniciar partida según estos porcentajes.
Los edificios existentes se pueden **comprar** pero no son terrenos vacíos.

---

## 5. Zona Muelle del Ferry — Mecánica de Juego

La terminal del ferry a Cozumel (col 27-28, filas 19-21) es un **tile especial de infraestructura**:

- **No construible directamente** — es infraestructura pública
- **Genera demanda:** Propiedades en radio de 3 tiles reciben +15% demanda base
- **Eventos específicos:**
  - "Ampliación del muelle" → sube valor de todo sector Sur/Muelle +10%
  - "Primer crucero en Playa" → sube 5ta y hotelera +8%
  - "Cierre temporal por mantenimiento" → baja flujo -5% por 2 turnos
- **Mecánica de inversión:**
  - El jugador puede invertir en **infraestructura cercana** (restaurantes, tiendas, servicios turísticos en tiles adyacentes)
  - Propiedades adyacentes al muelle tienen bonus de flujo turístico
  - El flujo crece si el muelle se amplía (evento) — beneficia a quien ya invirtió

---

## 6. Colonias incluidas en esta fase

| Colonia | Ubicación en mapa | Carácter |
|---------|-------------------|----------|
| Luis Donaldo Colosio | Norte (filas 0-6, cols 10-17) | Emergente, street art, wellness |
| Xcalacoco / Coco Beach | Norte costero (filas 0-6, cols 18-29) | Premium beachfront, nuevos desarrollos |
| Gonzalo Guerrero | Centro (filas 9-14, cols 14-17) | Trendy, nómadas digitales, Airbnb |
| Centro | Centro (filas 9-14, cols 10-13) | Consolidado, mezcla local/turista |
| La Guadalupana | Centro-poniente (filas 9-14, cols 10-11) | Residencial popular en transición |
| Forjadores | Centro-poniente (filas 9-14, cols 12-13) | Mixto, desarrollo vertical nuevo |
| Fundadores | Centro-playa (filas 9-14, cols 22-25) | Turístico, 5ta Avenida sur |
| Zazil-Ha | Centro-este (filas 9-14, cols 18-21) | Residencial medio-alto, vida nocturna |
| Ejidal | Poniente (filas 9-22, cols 0-5) | Popular, familias locales |
| CTM | Poniente (filas 0-8, cols 0-5) | Popular, servicios básicos |
| Misión las Flores | Poniente-sur (filas 17-22, cols 0-5) | Residencial, fraccionamientos |
| Villas del Sol | Poniente (filas 14-18, cols 0-5) | Residencial accesible |
| Playacar Fase I | Sur (filas 25-27) | Lujo, mansiones, golf |
| Playacar Fase II | Sur (filas 28-31) | Condos, resorts all-inclusive |

---

## Siguiente paso

Una vez Felipe valide esta propuesta, se implementa:
1. Crear `src/data/scenarios/playa-del-carmen.json` con los datos editables
2. Actualizar `DataProvider` para leer del JSON
3. Actualizar `GameScene` para generar el mapa 40×32 con % desarrollo
4. Actualizar `GameEvents` para usar los eventos del JSON
5. Agregar tiles especiales (5ta Avenida, ferry terminal, Playacar gate)
