# MiniCity 89

MiniCity 89 is a retro-inspired 2D city builder built with Vue 3, Vite, and Tailwind CSS.

The project focuses on a readable top-down simulation with layered infrastructure, public services, animated traffic, animated water, weekly finances, and a growing set of city-management systems inspired by classic city builders.

## Features

- Procedural map generation with land, rivers, and lakes
- Grid-based city building
- Residential, commercial, and industrial zoning
- Roads and avenues
- Power and water networks
- Public services with progression levels
- Traffic, pollution, land value, decay, and fire systems
- Tile inspection and thematic overlays
- Weekly finances with adjustable taxes
- Save/load support
- Editable terrain tools for adding and removing water

## Tech Stack

- Vue 3
- Vite
- Tailwind CSS
- JavaScript

## Getting Started

### Requirements

- Node.js 18+ recommended
- npm

### Install

```bash
npm install
```

### Run in development

```bash
npm run dev
```

### Build for production

```bash
npm run build
```

### Preview production build

```bash
npm run preview
```

## Project Structure

```text
src/
  components/     UI panels, toolbar, grid, modal, finance window
  composables/    Core game state and simulation logic
  lib/            Tile sprite and rendering helpers
  assets/         Sprites, tilesets, and visual resources
```

## Current Gameplay Scope

- Paint zones and infrastructure directly on the map
- Manage road access, electricity, water, garbage, education, health, security, and fire coverage
- Monitor city indicators through overlays and dashboard alerts
- Balance growth, upkeep, demand, pollution, and land value
- Shape water manually with terrain editing tools

## Notes

- The simulation is still under active balancing and visual polish.
- Water autotiling and terrain visuals are based on animated sprite tilesets.
- The project includes `SPEC.md` and `BACKLOG.md` for design direction and roadmap tracking.

## License

No license file is currently defined in this repository.
