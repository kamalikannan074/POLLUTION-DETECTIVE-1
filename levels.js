/**
 * Pollution Detective — Level & Case Definitions (Phase 1)
 * Logical canvas size: 960 x 600
 */

window.GAME_LEVELS = [
  {
    id: 1,
    title: "Case 1: The Murky River",
    location: "Greenwood Riverside Park",
    briefing:
      "Fishermen reported strange foam and discolored water along the riverbank. Locate and tag all 4 illegal pollution sources before your air mask filter runs low!",
    timeLimit: 75,
    theme: {
      ground: "#1e3a2f",
      groundDetail: "#244739",
      zoneType: "river",
      zoneRect: { x: 0, y: 230, w: 960, h: 120 },
      zoneColor: "#0e4d64",
      ambient: "leaves"
    },
    playerStart: { x: 90, y: 120 },
    obstacles: [
      { x: 220, y: 70, w: 90, h: 65, kind: "shed", label: "Pump Shed" },
      { x: 560, y: 60, w: 110, h: 75, kind: "trees", label: "Pine Grove" },
      { x: 380, y: 430, w: 140, h: 55, kind: "crates", label: "Park Bench" },
      // Bridges over the river are walkable; riverbanks are open for Phase 1 flow
      { x: 760, y: 420, w: 95, h: 80, kind: "trees", label: "Willow Cluster" }
    ],
    clues: [
      {
        id: "c1-pipe",
        type: "pipe",
        name: "Unmarked Runoff Pipe",
        x: 340,
        y: 225,
        radius: 26,
        points: 150,
        fact: "Illegal storm-drain pipes often dump untreated industrial dye directly into rivers."
      },
      {
        id: "c1-barrel",
        type: "barrel",
        name: "Corroded Oil Drum",
        x: 780,
        y: 135,
        radius: 24,
        points: 150,
        fact: "A single liter of motor oil can contaminate up to 1 million liters of freshwater."
      },
      {
        id: "c1-plastic",
        type: "trash",
        name: "Dumped Plastic Mound",
        x: 170,
        y: 470,
        radius: 28,
        points: 120,
        fact: "Microplastics broken down from riverside litter enter the aquatic food chain."
      },
      {
        id: "c1-foam",
        type: "chemical",
        name: "Detergent Foam Slick",
        x: 650,
        y: 350,
        radius: 26,
        points: 180,
        fact: "Phosphate-rich runoff triggers algal blooms that deplete oxygen in rivers."
      }
    ],
    hazards: [
      { x: 460, y: 290, radius: 32, vx: 55, vy: 0, minX: 260, maxX: 700, damage: 18, kind: "sludge" },
      { x: 280, y: 450, radius: 26, vx: 0, vy: 45, minY: 380, maxY: 540, damage: 15, kind: "fumes" }
    ]
  },

  {
    id: 2,
    title: "Case 2: Smoggy Alley",
    location: "Ironworks Industrial District",
    briefing:
      "Air quality sensors spiked overnight near the old warehouses. Track down all 5 emissions and chemical violations while dodging drifting toxic smog clouds.",
    timeLimit: 85,
    theme: {
      ground: "#262a34",
      groundDetail: "#2f3542",
      zoneType: "road",
      zoneRect: { x: 0, y: 255, w: 960, h: 90 },
      zoneColor: "#1b1e26",
      ambient: "smog"
    },
    playerStart: { x: 80, y: 300 },
    obstacles: [
      { x: 180, y: 70, w: 150, h: 110, kind: "building", label: "Warehouse A" },
      { x: 470, y: 65, w: 160, h: 115, kind: "building", label: "Foundry" },
      { x: 750, y: 80, w: 120, h: 95, kind: "crates", label: "Scrap Yard" },
      { x: 200, y: 420, w: 140, h: 100, kind: "building", label: "Depot" },
      { x: 610, y: 425, w: 150, h: 95, kind: "crates", label: "Shipping Containers" }
    ],
    clues: [
      {
        id: "c2-stack",
        type: "smokestack",
        name: "Unfiltered Exhaust Vent",
        x: 655,
        y: 165,
        radius: 26,
        points: 180,
        fact: "Scrubbers on industrial smokestacks trap particulate matter (PM2.5) before release."
      },
      {
        id: "c2-truck",
        type: "exhaust",
        name: "Idling Diesel Fleet",
        x: 410,
        y: 300,
        radius: 28,
        points: 150,
        fact: "Heavy diesel engines emit nitrogen oxides (NOx), a key ingredient in urban smog."
      },
      {
        id: "c2-drums",
        type: "chemical",
        name: "Leaking Solvent Drums",
        x: 845,
        y: 225,
        radius: 25,
        points: 180,
        fact: "Volatile organic compounds (VOCs) evaporate into ground-level ozone on warm days."
      },
      {
        id: "c2-burn",
        type: "trash",
        name: "Illegal Tire Burn Pit",
        x: 115,
        y: 515,
        radius: 28,
        points: 200,
        fact: "Burning rubber releases toxic dioxins and heavy soot into surrounding neighborhoods."
      },
      {
        id: "c2-spill",
        type: "barrel",
        name: "Overflowing Coolant Vat",
        x: 495,
        y: 510,
        radius: 25,
        points: 170,
        fact: "Closed-loop cooling systems prevent chemical coolant from entering city storm sewers."
      }
    ],
    hazards: [
      { x: 350, y: 150, radius: 34, vx: 0, vy: 70, minY: 95, maxY: 230, damage: 20, kind: "fumes" },
      { x: 560, y: 300, radius: 36, vx: 85, vy: 0, minX: 460, maxX: 860, damage: 20, kind: "fumes" },
      { x: 390, y: 470, radius: 30, vx: 65, vy: 0, minX: 360, maxX: 575, damage: 18, kind: "sludge" }
    ]
  },

  {
    id: 3,
    title: "Case 3: Silent Harbor",
    location: "Eastbay Commercial Docks",
    briefing:
      "A nocturnal oil sheen has coated the harbor piers. Gather evidence on all 5 maritime pollution sources before the tide carries the contamination out to sea.",
    timeLimit: 90,
    theme: {
      ground: "#1e293b",
      groundDetail: "#334155",
      zoneType: "harbor",
      zoneRect: { x: 0, y: 390, w: 960, h: 210 },
      zoneColor: "#0c3547",
      ambient: "mist"
    },
    playerStart: { x: 100, y: 110 },
    obstacles: [
      { x: 190, y: 120, w: 120, h: 80, kind: "crates", label: "Cargo Stack" },
      { x: 440, y: 90, w: 140, h: 90, kind: "building", label: "Harbor Master" },
      { x: 720, y: 125, w: 120, h: 80, kind: "crates", label: "Container Row" },
      { x: 260, y: 310, w: 100, h: 50, kind: "shed", label: "Fuel Pump" },
      { x: 630, y: 310, w: 110, h: 50, kind: "shed", label: "Dock Office" }
    ],
    clues: [
      {
        id: "c3-bilge",
        type: "barrel",
        name: "Bilge Oil Discharge",
        x: 150,
        y: 465,
        radius: 28,
        points: 200,
        fact: "Oily bilge water must be pumped to shore treatment facilities, never overboard."
      },
      {
        id: "c3-nets",
        type: "trash",
        name: "Abandoned Ghost Nets",
        x: 470,
        y: 495,
        radius: 28,
        points: 180,
        fact: "Discarded fishing nets trap marine wildlife for decades as 'ghost gear'."
      },
      {
        id: "c3-cargo",
        type: "chemical",
        name: "Cracked Resin Container",
        x: 840,
        y: 265,
        radius: 26,
        points: 200,
        fact: "Spilled plastic pellets (nurdles) wash onto beaches and are mistaken for food by seabirds."
      },
      {
        id: "c3-paint",
        type: "pipe",
        name: "Drydock Paint Runoff",
        x: 390,
        y: 245,
        radius: 25,
        points: 170,
        fact: "Anti-fouling boat paints contain heavy metals that harm shellfish habitats."
      },
      {
        id: "c3-barge",
        type: "smokestack",
        name: "Bunker Fuel Generator",
        x: 800,
        y: 480,
        radius: 27,
        points: 220,
        fact: "Shore power connections let docked ships turn off high-sulfur auxiliary engines."
      }
    ],
    hazards: [
      { x: 310, y: 460, radius: 34, vx: 90, vy: 0, minX: 200, maxX: 430, damage: 22, kind: "sludge" },
      { x: 640, y: 475, radius: 34, vx: 95, vy: 0, minX: 520, maxX: 760, damage: 22, kind: "sludge" },
      { x: 520, y: 240, radius: 30, vx: 0, vy: 70, minY: 200, maxY: 360, damage: 18, kind: "fumes" }
    ]
  }
];
