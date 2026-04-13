# THE REAL ARCADE ESTATE — Style Guide

## Visual Direction: "Tropical Arcade"

Isometrico limpio con bordes definidos, colores saturados tropicales, y personalidad caribeña.
NO realista. NO pixel art retro. Un punto medio entre el encanto cartoon de Two Point Hospital
y la claridad vibrante de Monopoly GO!, con la calidad isometrica de Manor Lords.

**Palabras clave:** Tropical, vibrante, limpio, divertido, profesional, caribeño, arcade.

---

## 1. Paleta de Colores

### 1.1 Colores Base (Fondos y Superficies)

| Token                  | Hex       | Uso                                          |
|------------------------|-----------|----------------------------------------------|
| `--game-bg`            | `#0a0e1a` | Fondo principal, overlays oscuros             |
| `--game-bg-light`      | `#111827` | Fondo alternativo, cards secundarias          |
| `--game-panel`         | `#1a1f2e` | Panels, cards, contenedores                   |
| `--game-panel-hover`   | `#242a3d` | Panel en hover/focus                          |
| `--game-border`        | `#2a3040` | Bordes de panel, separadores                  |
| `--game-border-active` | `#3a4560` | Bordes activos, focus rings                   |

### 1.2 Colores Principales (Acciones y Marca)

| Token                  | Hex       | Uso                                          |
|------------------------|-----------|----------------------------------------------|
| `--game-accent`        | `#4a9eff` | Accion principal, links, seleccion, marca     |
| `--game-accent-hover`  | `#6bb3ff` | Hover del accent                              |
| `--game-gold`          | `#ffd700` | Dinero, recompensas, premium, peak            |
| `--game-gold-light`    | `#ffe44d` | Gold en hover, highlights                     |

### 1.3 Colores Semanticos (Estado)

| Token                  | Hex       | Uso                                          |
|------------------------|-----------|----------------------------------------------|
| `--game-success`       | `#22c55e` | Positivo, ganancia, boom, renta               |
| `--game-success-light` | `#4ade80` | Success hover, backgrounds claros             |
| `--game-danger`        | `#ef4444` | Negativo, perdida, bust, error                |
| `--game-danger-light`  | `#f87171` | Danger hover                                  |
| `--game-warning`       | `#f59e0b` | Alerta, precaucion, eventos                   |
| `--game-warning-light` | `#fbbf24` | Warning hover                                 |

### 1.4 Colores Tropicales (Identidad PDC)

Estos colores se usan para dar personalidad caribeña al juego: tiles del mapa,
acentos de zona, tints de edificios, y elementos decorativos.

| Nombre              | Hex       | Uso                                          |
|---------------------|-----------|----------------------------------------------|
| Turquesa Caribe     | `#30c8e0` | Mar, agua, zona hotelera                      |
| Turquesa Profundo   | `#20b8d0` | Mar profundo, sombra de agua                  |
| Arena Calida        | `#f0e8c8` | Playa, fondos calidos                         |
| Arena Oscura        | `#e0d8b8` | Sombra de arena                               |
| Coral Tropical      | `#ff6b6b` | Acentos energeticos, CTAs secundarios         |
| Verde Selva         | `#22c55e` | Vegetacion, zonas residenciales               |
| Verde Jardin        | `#a8c090` | Tiles residenciales, areas verdes             |
| Rosa Bugambilia     | `#ff69b4` | Detalles florales, acentos femeninos          |
| Naranja Atardecer   | `#ff8c42` | Peak, calidez, developer role                 |
| Morado Noche        | `#6b5ce7` | Vida nocturna, Coco Bongo, entretenimiento    |

### 1.5 Colores por Rol

Cada rol tiene un color dominante para su identidad visual:

| Rol          | Color Primario | Hex       | Color Secundario | Hex       |
|--------------|----------------|-----------|------------------|-----------|
| Developer    | Naranja Ambar  | `#f59e0b` | Naranja Calido   | `#ff8c42` |
| Broker       | Azul Marino    | `#3b82f6` | Azul Profundo    | `#1d4ed8` |
| Investor     | Verde Esmeralda| `#22c55e` | Dorado           | `#ffd700` |

### 1.6 Colores por Ciclo de Mercado

El ambiente visual completo del juego cambia segun el ciclo. Estos se aplican como
filtro post-processing en la camara de Phaser + color del HUD.

| Ciclo     | Color Dominante | Hex       | Atmosfera          | Tint Filter   |
|-----------|-----------------|-----------|--------------------|--------------:|
| Recovery  | Naranja Amanecer| `#ffa07a` | Calido, optimista  | Warm +10%     |
| Boom      | Verde Brillante | `#22c55e` | Vibrante, energico | Saturate +15% |
| Peak      | Dorado          | `#ffd700` | Abundante, dorado  | Gold overlay  |
| Bust      | Azul Frio       | `#6b7280` | Frio, desaturado   | Desat -20%    |

---

## 2. Tipografia

### 2.1 Stack Tipografico

| Familia          | Variable CSS    | Uso                                          |
|------------------|-----------------|----------------------------------------------|
| **Bungee**       | `--font-display`| Logo, titulos grandes, headings de seccion    |
| **Space Mono**   | `--font-mono`   | Numeros, cash, porcentajes, stats, turnos     |
| **Inter**        | `--font-ui`     | Body text, descripciones, labels, tooltips    |
| **Press Start 2P** | `--font-game` | Solo para: grado (S/A/B/C/D/F), game over    |

**Regla:** "Press Start 2P" queda reservado exclusivamente para momentos arcade
impactantes (grado final, badges). NO para UI general — es dificil de leer en
textos largos y da sensacion retro que no queremos en toda la UI.

### 2.2 Escala Tipografica

```
--text-xs:      10px  (0.625rem)  — Caption, meta, etiquetas muy pequenas
--text-sm:      12px  (0.75rem)   — Labels, stats, texto secundario
--text-base:    14px  (0.875rem)  — Body text, descripciones
--text-lg:      18px  (1.125rem)  — Subtitulos, section headers
--text-xl:      24px  (1.5rem)    — Titulos de pantalla
--text-2xl:     32px  (2rem)      — Headings prominentes
--text-display: 48px  (3rem)      — Logo, grado final, numeros hero
```

### 2.3 Reglas de Uso

- **Numeros y dinero** siempre en `Space Mono` — monospace asegura que $1,234 no "salte"
  al actualizar, y da sensacion de datos financieros profesionales
- **Titulos** en `Bungee` — blocky, divertida, legible en isometrico, perfecta para arcade
- **Texto de UI** en `Inter` — neutral, excelente legibilidad, escalas pequenas
- **Grado de score** en `Press Start 2P` a `--text-display` — el unico momento retro-arcade
- **Line height:** 1.2 para headings, 1.5 para body text
- **Letter spacing:** +0.05em para labels uppercase, normal para body

---

## 3. Isometria — Proporciones y Reglas

### 3.1 Grid Isometrico

```
Tile base:       132px ancho x 66px alto (ratio 2:1)
Tile profundidad: 35px (cara lateral de bloques)
Half-tile:       66px x 33px
Angulo:          ~26.57° (atan(0.5)) — isometria estandar 2:1
```

### 3.2 Reglas de Profundidad

```
Capa 0: Tiles de terreno              depth = row + col
Capa 1: Detalles (arboles, bancas)    depth = row + col + 0.3
Capa 2: Edificios                     depth = row + col + 0.5
Capa 3: Overlays (owned, rented)      depth = row + col + 0.8
Capa 4: Vehiculos y peatones          depth = row + col + 0.9
Capa TOP: Seleccion highlight         depth = 10000
```

### 3.3 Proporcion de Edificios

Los edificios crecen en altura manteniendo la base del tile. Proporciones por piso:

```
1 piso:   132 x 101px  (66 tile + 35 depth)
2 pisos:  132 x 136px  (66 + 35 + 35)
3 pisos:  132 x 171px  (66 + 35 + 35 + 35)
4 pisos:  132 x 206px
5+ pisos: 132 x (66 + pisos × 35)px
```

### 3.4 Sombra Proyectada

Todos los objetos 3D (edificios, arboles, detalles) proyectan sombra consistente:

- **Direccion:** 45° suroeste (abajo-izquierda en isometrico)
- **Distancia:** 8px por piso de altura
- **Color:** `rgba(0, 0, 0, 0.15)` — sutil, no domina
- **Forma:** Elipse aplastada en perspectiva isometrica

### 3.5 Iluminacion

La fuente de luz viene del noreste (arriba-derecha):

- **Cara izquierda** de edificios: color claro (wallLight) — recibe luz directa
- **Cara derecha** de edificios: color oscuro (wallDark) — en sombra
- **Techo:** Color de roof — iluminacion cenital
- **Consistencia:** TODOS los edificios y objetos respetan esta misma direccion de luz

---

## 4. Componentes UI

### 4.1 Panels y Cards

```
Fondo:          var(--game-panel)       #1a1f2e
Borde:          var(--game-border)      #2a3040, 1px solid
Border radius:  8px (lg) / 6px (md) / 4px (sm)
Padding:        16px (p-4) standard, 12px (p-3) compacto
Backdrop:       blur(8px) + 90% opacity para overlays sobre el mapa
Hover:          border-color → var(--game-accent), bg → var(--game-panel-hover)
```

### 4.2 Botones

**Primario (acciones principales):**
```
Background:     var(--game-accent)      #4a9eff
Text:           var(--game-bg)          #0a0e1a (oscuro sobre claro)
Hover:          var(--game-gold)        #ffd700
Font:           var(--font-display) / Bungee, text-sm (12px)
Padding:        8px 16px
Border radius:  6px
Transition:     all 200ms ease
Active:         transform: scale(0.95)  ← micro-interaccion de press
```

**Secundario (acciones alternativas):**
```
Background:     transparent
Border:         1px solid var(--game-border)
Text:           var(--game-accent)
Hover:          border-color → var(--game-accent), bg → var(--game-panel)
```

**Peligro (vender, cancelar):**
```
Background:     var(--game-danger)
Text:           white
Hover:          var(--game-danger-light)
```

**Disabled:**
```
Opacity:        50%
Cursor:         not-allowed
Pointer events: none
```

### 4.3 Badges y Tags

Para estados, zonas, tipos de propiedad:

```
Font:           var(--font-ui), text-xs (10px), uppercase, tracking-wide
Padding:        2px 8px
Border radius:  4px (rounded)
Background:     color al 15% opacity
Text:           color al 100%
```

Ejemplo: Badge "BOOM" = `bg-game-success/15 text-game-success`

### 4.4 Toasts y Notificaciones

```
Posicion:       Bottom-left, stack vertical (gap 8px)
Max visible:    3 simultaneos
Ancho:          320px max
Animacion in:   slide-up 300ms + fade
Animacion out:  slide-down 200ms + fade (auto-dismiss 4-5s)
Borde izquierdo: 3px solid con color semantico
Shadow:         0 4px 12px rgba(0,0,0,0.3)
```

### 4.5 Tooltips

```
Background:     var(--game-bg) con 95% opacity
Border:         1px solid var(--game-border)
Font:           var(--font-ui), text-sm
Max width:      280px
Padding:        8px 12px
Border radius:  6px
Arrow:          6px triangulo CSS apuntando al trigger
Delay:          300ms antes de aparecer
Shadow:         0 2px 8px rgba(0,0,0,0.4)
```

---

## 5. Identidad Visual por Zona (Playa del Carmen)

Cada zona del mapa tiene una identidad visual reconocible:

### 5.1 Mar Caribe (cols 16-18)
- **Color base:** Turquesa `#30c8e0` con gradiente a profundo `#20b8d0`
- **Animacion:** Olas shimmer (alpha 0.8→1.0, 2-3.5s yoyo)
- **Detalles:** Reflejos de luz, espuma en orilla, transparencia gradual

### 5.2 Playa (col 15)
- **Color base:** Arena calida `#f0e8c8`
- **Detalles:** Conchas dispersas, palapas, kayaks, toallas de colores
- **Textura:** Granulada, no plana — puntillismo sutil

### 5.3 Zona Hotelera (cols 12-14)
- **Color base:** Tropical blue `#90c8d8`
- **Edificios:** Tonos blancos/grises limpios, muchas ventanas azuladas
- **Detalles:** Palmeras altas, piscinas en rooftop (rectangulo azul), sombrillas

### 5.4 5ta Avenida Peatonal (col 7)
- **Color base:** Dorado `#e8d8a0` (adoquin)
- **Textura:** Patron de adoquin con lineas, no plano
- **Detalles:** Palmeras en maceta, luces vintage, arte callejero, bancas
- **Vida:** Maxima densidad de peatones

### 5.5 Zona Comercial (cols 4-6, 8-10)
- **Color base:** Arena calida `#d4c8a8`
- **Edificios:** Colores tropicales variados, toldos, letreros
- **Detalles:** Tiendas con escaparates, restaurantes con terraza

### 5.6 Gonzalo Guerrero — Zona Residencial/Mixta (cols 0-2)
- **Color base:** Verde jardin `#a8c090`
- **Edificios:** Casas coloridas estilo mexicano (rosa, amarillo, turquesa, terracota)
- **Detalles:** Bugambilias, bicicletas, tienditas con toldos rayados

### 5.7 Calles y Avenidas
- **Color base:** Gris asfalto `#707070` con marcas de carril
- **5ta Avenida Peatonal:** Dorado `#e8d8a0` — la unica calle especial
- **Intersecciones:** Gris mas oscuro `#686868` con marcas de cruce peatonal
- **Detalles:** Vehiculos animados, semaforos, señaletica

---

## 6. Iconografia

### 6.1 Estilo de Iconos

- **Estilo:** Outlined (trazo 2px) para estado normal, Filled para estado activo
- **Tamano base:** 24x24px, escalable a 16px (compact) y 32px (large)
- **Color:** Hereda del contexto (text-current) o usa color semantico
- **Border radius:** Consistente con estilo rounded del juego (no sharp corners)
- **Grid:** Diseñados en grid de 24x24 con 2px padding interior

### 6.2 Set de Iconos Necesarios

**Acciones (8 iconos):**
- Comprar: bolsa de dinero con signo $
- Vender: etiqueta de precio con flecha saliente
- Construir: martillo cruzado con planos
- Renovar: brocha con sparkle
- Hipoteca: edificio con signo $ encima
- Negociar: dos manos estrechándose (broker)
- End Turn: reloj con flecha circular
- Deshacer: flecha curva hacia atras

**Metricas (6 iconos):**
- Cash: billete con signo $
- Reputacion: estrella de 5 puntas
- Impacto Urbano: skyline de 3 edificios
- Resiliencia: escudo con checkmark
- Turnos: calendario con numero
- Acciones: moneda/ficha circular

**Ciclo de Mercado (4 iconos):**
- Boom: flecha diagonal subiendo con sparkles (verde)
- Peak: corona / montaña con bandera (dorado)
- Bust: flecha diagonal bajando con lluvia (rojo)
- Recovery: amanecer / sol emergiendo (naranja)

**Tipos de Propiedad (5 iconos):**
- Terreno: parcela vacia con esquinas
- Residencial: casa con techo triangular
- Comercial: tienda con toldo
- Hotel: edificio alto con palmera
- Mixto: casa + tienda combinados

**Eventos (13 iconos — uno por evento de PDC):**
- Sargazo: alga marina ondulada
- Spring Break: lentes de sol + palmera
- Festival BPM: nota musical + bocina
- Temporada Alta: sol brillante con termometro
- Nueva Ruta Aerea: avion con flecha
- Huracan: espiral de viento
- Crisis Global: grafica cayendo con globo
- Tren Maya: tren sobre rieles
- Regulacion Airbnb: casa con prohibido
- Boom Nomadas: laptop con wifi
- Escasez Materiales: ladrillos con X
- Sube el Dolar: USD con flecha arriba
- Estacion Tren Maya: estacion con tren

---

## 7. Animaciones y Motion

### 7.1 Principios de Movimiento

- **Ease out** para entradas (elementos que aparecen): `ease-out` o `cubic-bezier(0, 0, 0.2, 1)`
- **Ease in** para salidas (elementos que desaparecen): `ease-in` o `cubic-bezier(0.4, 0, 1, 1)`
- **Spring** para feedback de accion (compra, venta): overshoot sutil
- **Linear** solo para loops continuos (agua, rotacion de vehiculos)

### 7.2 Duraciones Estandar

```
Instant:    100ms   — Hover states, color changes
Fast:       200ms   — Button press, micro-interactions
Normal:     300ms   — Panel slide, toast appear
Moderate:   400ms   — Number lerp, score bars
Slow:       600ms   — Screen transitions, cinematics
```

### 7.3 Animaciones de Mapa (Phaser)

| Elemento      | Tipo              | Duracion   | Easing      |
|---------------|-------------------|------------|-------------|
| Agua          | Alpha yoyo        | 2000-3500ms| Linear      |
| Arboles       | Rotation yoyo ±1.5°| 3000-3500ms| Sine        |
| Vehiculos     | Linear movement   | 3000-7000ms| Linear      |
| Peatones      | XY oscillation    | 4000-7000ms| Sine        |
| Seleccion     | Alpha yoyo pulse  | 700ms      | Sine        |
| Construccion  | Scale bounce      | 500ms      | Back.Out    |
| Compra        | Coin particles up | 800ms      | Quad.Out    |

### 7.4 Animaciones de UI (React/CSS)

| Elemento      | Animacion         | Duracion   | Easing      |
|---------------|-------------------|------------|-------------|
| Panel slide   | translateX(100→0) | 250ms      | ease-out    |
| Toast appear  | translateY(20→0)  | 300ms      | ease-out    |
| Toast dismiss | translateY(0→-20) | 200ms      | ease-in     |
| Button press  | scale(1→0.95→1)   | 100ms      | ease        |
| Number change | Lerp animado      | 400ms      | Cubic out   |
| Score bars    | width 0→N%        | 500ms      | ease-out    |
| Grade reveal  | scale(0→1.2→1)    | 600ms      | Back.Out    |
| Fade in       | opacity 0→1       | 300ms      | ease-out    |

---

## 8. Layout y Spacing

### 8.1 Grid de UI

```
HUD:              Fixed top, full width, z-40
Property Panel:   Fixed right, 320px width, z-30
Event Toasts:     Fixed bottom-left, 320px max, z-30
Overlays:         Fixed inset-0, centered content, z-50
```

### 8.2 Spacing Scale (Tailwind)

```
4px   (p-1)  — Micro spacing, icon gaps
8px   (p-2)  — Tight spacing, badge padding
12px  (p-3)  — Compact panel padding
16px  (p-4)  — Standard panel padding, section gaps
24px  (p-6)  — Section separation
32px  (p-8)  — Screen padding, major sections
48px  (p-12) — Hero spacing
```

---

## 9. Do's and Don'ts

### DO:
- Usar colores tropicales saturados para dar vida al mapa
- Mantener UI panels oscuros con alto contraste para legibilidad sobre el mapa
- Usar `Space Mono` para TODOS los numeros financieros (cash, porcentajes, etc.)
- Animar cambios de numeros con lerp — nunca saltar de valor
- Respetar la direccion de luz noreste en TODOS los objetos isometricos
- Usar sombra proyectada consistente en todos los edificios
- Dar feedback visual inmediato a cada accion del jugador
- Usar colores de rol consistentemente en toda la UI
- Mantener touch targets de minimo 44x44px en mobile

### DON'T:
- NO usar "Press Start 2P" para texto general — solo grados y game over
- NO usar colores planos sin gradiente en el mapa — todo tile tiene variacion
- NO mezclar estilos de icono (outlined Y filled en el mismo contexto)
- NO hacer edificios sin cara lateral (depth) — se ve plano e inconsistente
- NO usar sombras CSS pesadas en UI panels — mantener sutil con backdrop-blur
- NO poner texto blanco sobre colores claros del mapa sin fondo oscuro
- NO animar todo al mismo tiempo — dar secuencia y jerarquia a las animaciones
- NO ignorar el ciclo de mercado en el ambiente visual — es un indicador clave
- NO usar hex colors directos — siempre referir a tokens CSS del theme

---

## 10. Ejemplos de Aplicacion

### 10.1 Card de Seleccion de Rol (MainMenu)

```
┌─────────────────────────────┐
│  [Ilustracion Developer]    │  ← 200x280px, semi-cartoon
│                             │
│  DESARROLLADOR              │  ← Bungee, text-lg, color naranja
│  ★★☆ Dificultad Media      │  ← Inter, text-xs, estrellas
│                             │
│  Compra terrenos, construye │  ← Inter, text-sm, text-gray-400
│  proyectos y vende...       │
│                             │
│  $5,000,000  3 acciones     │  ← Space Mono, text-sm, gold + white
│  ████████░░ Impacto 35%     │  ← Barra visual de score weight
└─────────────────────────────┘
   bg-game-panel, border naranja sutil, hover: border naranja fuerte
```

### 10.2 HUD de Gameplay

```
┌──────────┐    ┌──────────────┐    ┌──────────┐
│ [Avatar] │    │  MES 24/60   │    │ x1.35    │
│ DEV      │    │  ████████░░  │    │ ▲ BOOM   │
│ $3.2M    │    │  ⬡⬡⬡○○ 3acc │    │ ~~~~~~~~ │
│ ★72 Rep  │    │ [SIGUIENTE]  │    │ [MAPA M] │
│ 🏠 5     │    │              │    │          │
└──────────┘    └──────────────┘    └──────────┘
 Space Mono       Bungee btn        Space Mono
 para numeros     accent bg         sparkline
```

### 10.3 Scorecard Compartible (GameOver)

```
┌─────────────────────────────────────┐
│        THE REAL ARCADE ESTATE       │  ← Bungee, accent
│     ─── PLAYA DEL CARMEN ───        │  ← Inter, gold
│                                     │
│              ╔═══╗                   │
│              ║ A ║                   │  ← Press Start 2P, 48px
│              ╚═══╝                   │
│            78 / 100                  │  ← Space Mono
│                                     │
│  [Skyline isometrico del jugador]   │  ← Phaser snapshot
│                                     │
│  Riqueza ████████░░  80             │
│  Reputa  ██████░░░░  60             │
│  Impact  █████████░  90             │
│  Resili  ███████░░░  70             │
│                                     │
│  💰 $12.5M  🏠 8 props  📈 +340%   │  ← Space Mono, iconos
│                                     │
│  #RealArcadeEstate                  │
│  [Compartir] [Retar amigo]          │  ← Botones accent/gold
└─────────────────────────────────────┘
```

---

## 11. Assets Requeridos — Checklist

### P0 (Lanzamiento)

- [ ] Style guide completo (este documento)
- [ ] Logo principal (SVG + PNG @1x @2x @3x)
- [ ] Icono app (32px, 64px, 128px, 256px, 512px)
- [ ] Favicon (16px, 32px)
- [ ] 3 ilustraciones de personajes (Developer, Broker, Investor) — full 500x700px
- [ ] 3 avatares circulares de personajes — 128x128px
- [ ] Set de iconos UI — ~36 SVGs (acciones, metricas, ciclos, tipos, eventos)
- [ ] Tipografia: cargar Bungee + Space Mono (Google Fonts)
- [ ] Splash screen animado (logo con bounce tween)
- [ ] Social headers (og:image 1200x630, Twitter card)

### P1 (Crecimiento)

- [ ] 13 ilustraciones de eventos — 400x250px cards
- [ ] Tiles custom de PDC (playa, mar, 5ta av, vegetacion) — 132x66px
- [ ] Landmarks isometricos (Coco Bongo, ferry, arco 5ta) — 132x200+px
- [ ] 30-50 badges de logros — 128x128px (locked + unlocked)
- [ ] Pantallas de carga con ilustraciones
- [ ] Animaciones de construccion (sprites de scaffold, grua, obreros)
- [ ] 3 sprites isometricos de personajes — 32x48px con 4-8 frames walk

### P2 (Plataforma)

- [ ] App Store screenshots (5 capturas diseñadas)
- [ ] Video trailer storyboard
- [ ] Templates de redes sociales
- [ ] Press kit completo
- [ ] Skins cosmeticos (3 sets de edificios alternativos)
- [ ] Arte para nuevas ciudades (Cancun, Tulum, CDMX)
