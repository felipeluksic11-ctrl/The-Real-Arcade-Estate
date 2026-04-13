# Mapeo Real de Playa del Carmen — Datos para el Grid del Juego

## Grid Real vs Grid del Juego

### Calles Reales (East-West = Calles, North-South = Avenidas)

**Avenidas (N→S, paralelas a la playa):**
```
Playa/Mar ← [1a Av] ← 5ta Av (peatonal) ← 10a ← 15a ← 20a ← 25a ← 30a ← [Hwy 307]
```

**Calles (E→W, perpendiculares):**
```
Norte ↑
  Calle 46 / Av CTM
  Calle 44
  Calle 42
  Calle 40
  Calle 38
  Calle 36
  Calle 34
  ...
  Calle 20
  Av. Constituyentes (≈ donde sería Calle 18)
  Calle 16
  Calle 14
  Calle 12
  Calle 10
  Calle 8
  Calle 6
  Calle 4
  Calle 2
  Av. Juárez (frontera sur del centro turístico)
  ↓ Playacar (sur)
```

### Mapeo a Grid del Juego (40 cols × 32 rows)

**Columnas (West→East):**
| Col | Real | Tipo |
|-----|------|------|
| 0-3 | Oeste de Hwy 307 | Residencial Ejidal/CTM |
| 4-5 | Franja comercial Hwy | Comercial |
| 6-7 | **Carretera Federal 307** | Road |
| 8-9 | Franja comercial oriente | Comercial |
| 10-12 | Av 30 - Av 25 | Centro poniente |
| 13-15 | Av 25 - Av 20 | Gonzalo Guerrero |
| 16-18 | Av 20 - Av 15 | GG / Zazil-Ha |
| 19-21 | Av 15 - Av 10 | Zazil-Ha |
| 22-24 | Av 10 - **5ta Avenida** | Corredor 5ta |
| 25 | **5ta Avenida peatonal** | Road Special |
| 26-27 | 5ta - 1a Av | Zona hotelera |
| 28-29 | **Playa** | Beach |
| 30-39 | **Mar Caribe** | Water |

**Filas (North→South):**
| Row | Calle Real | Notas |
|-----|-----------|-------|
| 0 | Calle 46 / CTM | Límite norte |
| 1 | Calle 44 | |
| 2 | Calle 42 | |
| 3 | **Calle 40** | |
| 4 | **Calle 38** | Road E-W |
| 5 | Calle 36 | Zona Colosio |
| 6 | Calle 34 | |
| 7 | Calle 32 | |
| 8 | Calle 30 | |
| 9 | Calle 28 | |
| 10 | Calle 26 | Zona GG / Centro |
| 11 | Calle 24 | |
| 12 | Calle 22 | |
| 13 | Calle 20 | |
| 14 | **Av. Constituyentes** | Road E-W principal |
| 15 | Calle 16 | |
| 16 | Calle 14 (peatonal parcial) | |
| 17 | Calle 12 | Fundadores |
| 18 | Calle 10 | |
| 19 | Calle 8 | |
| 20 | Calle 6 | |
| 21 | Calle 4 | Zona Muelle |
| 22 | Calle 2 | |
| 23 | **Av. Juárez** | Road E-W, ADO bus |
| 24 | Sur de Juárez | Transición a Playacar |
| 25 | Acceso Playacar | Road |
| 26-28 | Playacar Fase I | Residencial lujo |
| 29-31 | Playacar Fase II | Resorts, golf |

---

## Landmarks y Features Reales (con coordenadas de grid)

### Parques y Áreas Verdes
| Nombre | Col | Row | Tipo |
|--------|-----|-----|------|
| Parque Fundadores | 26-27 | 17 | Plaza/parque junto a playa |
| Parque La Ceiba | 10-11 | 10-11 | Parque urbano |
| Unidad Deportiva Mario Villanueva | 12-14 | 3-5 | Canchas, pista atletismo |
| Jardines Playacar | 15-20 | 27-29 | Áreas verdes Playacar |
| Plazoleta 5ta Av / Constituyentes | 25 | 14 | Cruce peatonal |

### Monumentos y Atracciones
| Nombre | Col | Row | Tipo |
|--------|-----|-----|------|
| Portal Maya (escultura) | 27-28 | 17 | Monumento icónico playa |
| 3D Museum | 13 | 11 | Atracción |
| Xaman Ha Cultura (mural) | 8 | 9 | Arte público |
| "Ni una más" (escultura) | 8 | 9 | Memorial |

### Infraestructura
| Nombre | Col | Row | Tipo |
|--------|-----|-----|------|
| Muelle Ultramar (Ferry Cozumel) | 27-28 | 21-22 | Muelle/ferry |
| ADO Bus Terminal | 15 | 23 | Terminal autobuses |
| Modulo Policía Turística | 22 | 12 | Seguridad |
| Info Turística Norte | 25 | 4 | Módulo info |
| Info Turística Centro | 25 | 15 | Módulo info |

### Calles Peatonales
| Nombre | Orientación | Ubicación Grid |
|--------|-------------|---------------|
| 5ta Avenida | N-S | Col 25, Rows 4-23 |
| Calle 14 Norte (parcial) | E-W | Row 16, Cols 22-25 |
| Calle 16 Norte (parcial) | E-W | Row 15, Cols 22-25 |

### Plazas Comerciales
| Nombre | Col | Row |
|--------|-----|-----|
| Quinta Alegría Shopping | 25 | 13 |
| Paseo del Carmen | 25 | 22 |
| Calle Corazón | 25 | 11 |

### Canchas Deportivas (Unidad Deportiva)
| Tipo | Col | Row |
|------|-----|-----|
| Fútbol (3 canchas) | 12-14 | 3-4 |
| Tenis | 13 | 5 |
| Basketball (3 canchas) | 12-13 | 4-5 |
| Baseball | 14 | 4 |
| Pista atletismo | 13 | 3 |

---

## Tile Types para el Grid Real

Cada tile del grid (40×32) debería ser uno de estos tipos:

```
BUILDABLE:
  residential     → zonas residenciales (Ejidal, CTM, Playacar casas)
  commercial      → comercios locales, plazas, tiendas
  mixed           → uso mixto (GG, centro)
  hotel           → zona hotelera, resorts
  
NON-BUILDABLE:
  road            → Hwy 307, calles vehiculares
  road_special    → 5ta Avenida peatonal, calles peatonales
  beach           → franja de arena
  water           → Mar Caribe
  park            → NEW: parques, áreas verdes
  sports          → NEW: canchas, unidad deportiva
  plaza           → NEW: plazas comerciales, plazoletas
  pier            → NEW: muelle del ferry
  monument        → NEW: Portal Maya, esculturas
  bus_terminal    → NEW: ADO terminal
```

---

## Próximo Paso

Con estos datos, podemos:
1. Regenerar `playa-del-carmen.json` con el grid real calle por calle
2. Agregar tile types nuevos (park, sports, plaza, pier, monument)
3. Colocar landmarks en sus posiciones correctas
4. Las calles vehiculares van donde realmente van (cada 2 rows = 1 calle)
5. La 5ta Avenida va exactamente en col 25 de row 4 a row 23
