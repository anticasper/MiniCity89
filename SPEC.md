# MiniCity 89 - Current Specification

## Overview
- Name: `MiniCity 89`
- Genre: 2D grid-based city builder inspired by SimCity 1989
- Stack: Vue 3, JavaScript, Tailwind CSS, Vite
- Rendering style: flat top-down grid with retro colors and lightweight procedural sprites

## Current Playable Scope
- Procedural map with land, rivers and lakes on every new run
- Large scrollable city map with `48x48` tiles
- Full-screen play area with overlay HUD
- Construction of:
  - Residential zones
  - Commercial zones
  - Industrial zones
  - Roads
  - Power poles
  - Power lines
  - Hydroelectric plants
  - Water pumps
  - Pipes
  - Urban cleaning equipment with evolution:
    - Ecoponto
    - Central de Coleta
    - Aterro Sanitario
  - Education equipment with evolution:
    - Escola Municipal
    - Escola Estadual
    - Campus
  - Health equipment with evolution:
    - Posto de Saude
    - UPA
    - Hospital
  - Security equipment with evolution:
    - Base Policial
    - Delegacia
    - Batalhao
- Bulldoze tool
- Dedicated inspection tool
- Weekly finance window with taxes by sector

## Visual Direction
- Flat 2D terrain, no elevation
- Zone colors are the first visual state of zoned land
- Buildings only appear after zone development starts
- Roads, power and water are layered transparently
- Traffic is visualized with simple animated flow on roads

## Map And Camera
- Tile size: `36x36`
- Grid size: `48x48`
- Map can be explored by scroll and drag-pan
- Initial view opens centered on the playable area

## User Interface

### Main Layout
- Full-screen game view
- Floating toolbar overlay on the left
- Floating dashboard overlay on the right
- Top status header
- Bottom message bar

### Toolbar
- Tool groups:
  - Zoning
  - Mobility
  - Power
  - Water
  - Sanitation
  - Education
  - Actions
- Time controls:
  - Pause
  - `1x`
  - `3x`
  - `6x`
- Layer filters:
  - All
  - Zones
  - Roads
  - Power
  - Water

### Dashboard
- Clock and calendar
- Population, jobs and money
- Trend charts for:
  - Population
  - Treasury
  - Jobs
- Demand bars for `R/C/I`
- Service bars for:
  - Power
  - Water
  - Traffic
  - Garbage
  - Education
  - Health
  - Security
  - Pollution
  - Land value
- Alerts list
- Tile inspection panel

## Game Systems

### Time
- In-game clock advances in hours
- Day, month and year are displayed
- Speed affects hours advanced per simulation tick

### Zoning
- Residential, commercial and industrial zones can be painted in areas
- Zones start as colored planned lots
- Development grows over time based on city conditions
- Growth depends on:
  - Road access
  - Power
  - Water
  - Traffic conditions
  - Garbage collection
  - Pollution level
  - Land value
  - Demand
- Residential and commercial zones are capped without educational coverage

### Power
- Hydroelectric plants generate capacity
- Poles and lines distribute the network
- Buildings are powered when adjacent to the powered grid

### Water
- Pumps must be placed on water terrain
- Pipes distribute supply
- Buildings are watered when adjacent to the supplied grid

### Roads And Traffic
- Roads provide road access for zones
- Zones generate traffic load onto adjacent roads
- Road network calculates:
  - total traffic load
  - total traffic capacity
  - congested roads
- Traffic affects growth and raises alerts
- Visual traffic flow is animated on the map

### Garbage
- Zones generate garbage demand
- Urban cleaning structures provide garbage capacity
- Cleaning structures require road adjacency to operate
- Coverage spreads through the connected road network
- Missing garbage service blocks healthy development and raises alerts
- Cleaning can evolve on the same tile:
  - `Ecoponto`
  - `Central de Coleta`
  - `Aterro Sanitario`

### Education
- Education structures provide educational capacity
- Coverage is based on local radius plus road-connected zone access
- Education currently benefits residential and commercial development
- Lack of educational coverage limits higher development stages
- Education can evolve on the same tile:
  - `Escola Municipal`
  - `Escola Estadual`
  - `Campus`

### Health
- Health structures provide health capacity
- Coverage is based on radius plus road-connected zone access
- Lack of health limits higher residential development
- Health can evolve on the same tile:
  - `Posto de Saude`
  - `UPA`
  - `Hospital`

### Security
- Security structures provide policing capacity
- Coverage is based on radius plus road-connected zone access
- Security supports commercial and industrial growth
- Security can evolve on the same tile:
  - `Base Policial`
  - `Delegacia`
  - `Batalhao`

### Pollution
- Industrial zones emit pollution based on development
- Urban cleaning structures also create localized impact
- Pollution spreads by radius and is tracked per zoned tile
- High pollution reduces growth and lowers land value

### Land Value
- Every zoned tile has a land value score
- Land value rises with:
  - Road access
  - Power
  - Water
  - Garbage service
  - Education
  - Health
  - Security
  - Nearby water
- Land value falls with:
  - Pollution
  - Heavy traffic
  - Missing services
- Land value affects both growth and weekly tax projection

### Inspection
- Hover inspection is available
- Dedicated inspect tool can pin a tile to the dashboard
- Inspection shows:
  - terrain
  - zone
  - development
  - residents
  - road status
  - power status
  - water status
  - garbage coverage
  - education coverage
  - health coverage
  - security coverage
  - pollution
  - land value
  - service on tile
  - traffic load
  - placement validity

## Controls
- Left click:
  - place selected tool
  - drag-zone or drag-build where supported
  - pin inspection when `Inspect` is selected
- Left click drag:
  - zone in rectangles
  - bulldoze in rectangles
  - roads, lines and pipes in paths
- Middle or right mouse drag:
  - pan the map
- Hover:
  - inspect tile preview

## Construction Rules
- Zones can only be placed on valid land without conflicting infrastructure
- Roads cannot overlap zones or special service structures
- Hydroelectric plants must be placed on water
- Pumps must be placed on water
- Landfills and schools must be placed on free land
- Service tools can also evolve an existing matching service to the next level on the same tile

## Economy
- Initial money: `20000`
- Every placement has a build cost except inspect and bulldoze
- Income is generated mainly by developed commercial and industrial zones
- Structure count contributes to ongoing city cost pressure
- Weekly finances project:
  - revenue by sector
  - expenses by area
  - adjustable taxes by residential, commercial and industrial
- Service upkeep scales with equipment level
- Land value modifies part of the tax projection

## Current Acceptance Snapshot
- Procedural rivers and lakes: done
- Layered utility rendering: done
- Area zoning and demolition: done
- Clock and speeds: done
- R/C/I demand: done
- Traffic simulation and animation: done
- Garbage management: done
- Education system: done
- Health system: done
- Security system: done
- Service levels and upgrades: done
- Pollution simulation: done
- Land value simulation: done
- Dedicated inspection tool: done
- Drag-pan navigation: done

## Next Planned Systems
- Urban decay
- Fire response
- Dedicated pollution and land value layers
- Area tiers and density stages
- Save/load
- Final balancing and polish
