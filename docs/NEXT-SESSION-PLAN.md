# Plan para Siguiente Sesión — Integración Kenney + Mapa Real

## Estado Actual (guardado en commit 22cdad7)
- ✅ Juego funcional: compra/venta, mercado, eventos, scoring, game over
- ✅ Mapa 40×32 con zonas reales de PDC
- ✅ 130+ POIs reales (Google Places + OpenStreetMap)
- ✅ forSale flag, edificios de escenario, landmarks
- ✅ Turn pacing async, cash animado, toasts de resumen
- ✅ Kenney assets descargados: 129 city tiles, 130 building pieces, 119 vehicle sprites
- ✅ Mapeo real calle por calle documentado (MAPEO-REAL-PDC.md)
- ✅ Catálogo de tiles Kenney (KENNEY-TILE-MAP.md)

## Fase A — Reemplazar Rendering con Kenney Sprites

### Paso 1: Actualizar Constantes de Tile
**Archivo:** `src/config/constants.ts`
```
TILE_WIDTH = 132  (era 128)
TILE_HEIGHT = 66  (era 64)
TILE_DEPTH = 35
```
Esto afecta: tileToScreen(), screenToTile(), camera bounds, todo el posicionamiento.

### Paso 2: Cargar Spritesheets en PreloadScene
**Archivo:** `src/phaser/scenes/PreloadScene.ts`
- Cambiar de `generateTileTextures()` a `this.load.atlasXML()`
- Cargar: cityTiles_sheet, buildingTiles_sheet, cityDetails_sheet
- Mantener texturas procedurales como fallback para tiles sin equivalente Kenney

### Paso 3: Crear Tile Type → Kenney Frame Mapping
**Nuevo archivo:** `src/phaser/assets/TileMapper.ts`
```typescript
const TILE_FRAMES: Record<string, string[]> = {
  road_ns: ['cityTiles_001.png', 'cityTiles_010.png'],
  road_ew: ['cityTiles_002.png'],
  road_intersection: ['cityTiles_003.png'],
  road_curve_ne: ['cityTiles_005.png'],
  sidewalk: ['cityTiles_006.png', 'cityTiles_007.png'],
  park: ['cityTiles_013.png', 'cityTiles_091.png'],
  pool: ['cityTiles_060.png'],
  terrain: ['cityTiles_090.png'],
  parking: ['cityTiles_110.png'],
  // etc.
};
```

### Paso 4: Actualizar GameScene Rendering
**Archivo:** `src/phaser/scenes/GameScene.ts`
- En `renderIsometricMap()`, usar frames del atlas en vez de texturas procedurales
- Para roads: determinar dirección basada en vecinos (auto-tiling)
- Para buildings: componer edificio modular con RenderTexture

### Paso 5: Actualizar Scenario JSON con Grid Real
**Archivo:** `src/data/scenarios/playa-del-carmen.json`
- Reorganizar grid según MAPEO-REAL-PDC.md
- Agregar tile types: park, sports, plaza, pier, monument
- Colocar landmarks en posiciones reales
- Agregar campo `roadDirection` para tiles de carretera

## Fase B — Personaje Jugador

### Paso 6: Crear Player Sprite
- Usar Kenney Isometric Prototype character (8 direcciones, 3 anims)
- O generar uno simple proceduralmente
- Sprite se mueve por tiles con pathfinding (EasyStar.js)

### Paso 7: Camera Follow
- Camera.startFollow(playerSprite) con lerp suave
- Click en tile = pathfind + walk animation
- Llegar a propiedad = abrir panel automáticamente

## Fase C — Tráfico y Vida

### Paso 8: Vehicle System
- Spawner de vehículos en tiles de road
- Movimiento a lo largo de calles con velocidad variable
- Usar sprites de Kenney (16 direcciones)
- 5-10 vehículos visibles a la vez (performance)

### Paso 9: Detalles Urbanos
- Árboles (cityDetails_001) en tiles de park
- Faroles (cityDetails_002) cada N tiles en roads
- Bancas (cityDetails_000) en pedestrian tiles

## Orden Recomendado para la Sesión
```
1. Constantes (5 min)
2. Cargar spritesheets (15 min)
3. Tile mapping (30 min)
4. Rerender con Kenney tiles (45 min)
5. Test y ajustes (15 min)
--- checkpoint: mapa visual con Kenney ---
6. Scenario JSON real (30 min)
7. Test mapa real (15 min)
--- checkpoint: mapa real de PDC con Kenney ---
8. Personaje (45 min)
9. Tráfico básico (30 min)
--- checkpoint: ciudad viva ---
```

## Archivos Clave a Modificar
- `src/config/constants.ts` — tile dimensions
- `src/phaser/scenes/PreloadScene.ts` — asset loading
- `src/phaser/scenes/GameScene.ts` — rendering con atlas frames
- `src/data/scenarios/playa-del-carmen.json` — grid real
- `src/data/DataProvider.ts` — nuevos tile types
- `src/data/ScenarioTypes.ts` — tipos actualizados

## Comando para Empezar
```
Continúa con el plan en docs/NEXT-SESSION-PLAN.md — 
empieza por el Paso 1 (actualizar constantes de tile a 132×66)
```
