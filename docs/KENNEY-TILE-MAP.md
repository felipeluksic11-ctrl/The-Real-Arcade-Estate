# Kenney Tile Mapping — City Tiles → Game Tile Types

## Tile Dimensions
- **Base tile**: 132px wide × 66px diamond (isometric ratio 2:1)
- **With depth**: 132 × 99-133px (includes side face ~35px)
- **Isometric half**: W=66, H=33 (for coordinate math)

## City Tiles Classification (from visual inspection)

### Roads (Straight)
| Tile | Direction | Notes |
|------|-----------|-------|
| 001 | N-S | Road straight vertical |
| 002 | E-W | Road straight horizontal |
| 010 | N-S | Road with sidewalk left |
| 080 | - | Full asphalt (parking/plaza) |

### Roads (Curves & Intersections)
| Tile | Type | Notes |
|------|------|-------|
| 003 | T-intersection | |
| 005 | Curve NE | |
| 020 | Curve SW | Roundabout-style |
| 040 | Dead end | Cul-de-sac |

### Roads with Features
| Tile | Feature |
|------|---------|
| 000 | Road + bus stop |
| 004 | Road + trees |
| 050 | Road + street lights |

### Sidewalk / Pedestrian
| Tile | Type |
|------|------|
| 006-009 | Sidewalk variants |
| 025 | Pedestrian crossing |

### Water / Pool
| Tile | Type |
|------|------|
| 060 | Swimming pool |
| 061 | Pool with edge |
| 062 | Water/fountain |

### Terrain / Empty
| Tile | Type |
|------|------|
| 080 | Full dark (asphalt) |
| 090 | Empty terrain (sand/earth) |
| 091 | Grass/park |

### Special
| Tile | Type |
|------|------|
| 110 | Parking lot |
| 120 | Sidewalk corner |
| 013 | Tree on grass |
| 018 | Red accent (market/shop front) |

## Building Tiles Classification

### Base Pieces (ground floor)
| Tile | Type | Notes |
|------|------|-------|
| 010 | Shop front (blue windows) | Ground floor commercial |
| 040 | Shop front (red accent) | Ground floor restaurant |
| 100 | Small shop (green) | Convenience store |

### Floor Pieces (stackable mid-sections)
| Tile | Type |
|------|------|
| 000 | Office floor (blue windows) |
| 001 | Residential floor (small windows) |
| 002 | Hotel floor (large windows) |

### Roof Pieces
| Tile | Type |
|------|------|
| 070 | Flat roof (tan) |
| 071 | Angled roof |
| 072 | Roof with AC unit |

### Details
| Detail | Type |
|--------|------|
| 000 | Bench |
| 001 | Tree (large) |
| 002 | Street light |
| 003 | Bus stop sign |
| 004 | Barrier/fence |

## Vehicle Sprites

### Directions (16 per vehicle)
```
N, NE, E, SE, S, SW, W, NW  (8 flat)
NEU, NEDown, NWU, NWD, SEU, SED, SWU, SWD  (8 slopes)
```

### Available Vehicles
| Type | Colors | Sprites |
|------|--------|---------|
| Sedan 1 | Red, Blue, Silver | 16 each |
| Sedan 2 | Red, Blue, Silver | 16 each |
| Taxi | Yellow | 16 |
| Police | B/W | 16 |
| Ambulance | White/Red | 16 |
| Garbage | Green | 16 |

## Integration Notes

### Coordinate System Change
```
Current:  TILE_WIDTH=128, TILE_HEIGHT=64  (flat diamonds)
Kenney:   TILE_WIDTH=132, TILE_HEIGHT=66  (block tiles with depth)

New constants needed:
  TILE_WIDTH = 132
  TILE_HEIGHT = 66  (diamond part only)
  TILE_DEPTH = 35   (side face height)
  TILE_HALF_W = 66
  TILE_HALF_H = 33
```

### Loading Strategy
Use Phaser's `this.load.atlasXML()` to load spritesheets:
```typescript
this.load.atlasXML('cityTiles', 'assets/kenney/cityTiles_sheet.png', 'assets/kenney/cityTiles_sheet.xml');
this.load.atlasXML('buildingTiles', 'assets/kenney/buildings/buildingTiles_sheet.png', 'assets/kenney/buildings/buildingTiles_sheet.xml');
```

Then reference frames by name: `this.add.image(x, y, 'cityTiles', 'cityTiles_010.png')`

### Building Assembly
Buildings are modular — stack pieces vertically:
1. Place base (ground floor with shop front)
2. Stack N floor pieces (for N-story building)
3. Cap with roof piece

For the game, pre-compose common combinations as RenderTextures:
- 2-story residential = base_residential + floor_residential + roof_flat
- 5-story hotel = base_hotel + 3×floor_hotel + roof_pool
- Landmark = custom composition per POI
