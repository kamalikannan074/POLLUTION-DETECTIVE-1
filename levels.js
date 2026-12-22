/**
 * Pollution Detective — Level & Case Definitions (Phase 1)
 * Logical canvas size: 960 x 600
 */

window.GAME_LEVELS = [
  {
    id: 0,
    isTutorial: true,
    title: "Tutorial: Find the Polluter",
    location: "Green River — Training Zone",
    briefing:
      "A single factory is polluting the river. Follow the on-screen guide: press SPACE to scan, press E to collect the river sample, follow the trail, and identify the factory!",
    timeLimit: 120,
    theme: {
      ground: "#1d3b2a",
      groundDetail: "#244734",
      zoneType: "valley",
      zoneRect: { x: 0, y: 245, w: 960, h: 110 },
      zoneColor: "#0e4d64",
      roadH: { x: 0, y: 155, w: 960, h: 52 },
      contaminatedWater: [
        { x: 255, y: 295, rx: 130, ry: 36, label: "Polluted River Water" }
      ],
      pollutionTrails: [
        {
          sourceClueId: "t-pipe",
          color: "rgba(163, 230, 53, 0.7)",
          points: [
            [180, 135],
            [180, 242],
            [245, 292]
          ]
        }
      ],
      ambient: "leaves"
    },
    playerStart: { x: 350, y: 225 },
    obstacles: [
      { x: 55, y: 30, w: 185, h: 105, kind: "factory", label: "Old Mill Factory" },
      { x: 420, y: 40, w: 130, h: 78, kind: "damagedTrees", label: "Damaged Trees" },
      { x: 760, y: 38, w: 140, h: 85, kind: "trees", label: "Pine Grove" },
      { x: 70, y: 415, w: 125, h: 95, kind: "trees", label: "Riverbank Grove" },
      { x: 740, y: 415, w: 130, h: 95, kind: "trees", label: "Oak Hollow" }
    ],
    clues: [
      {
        id: "t-pipe",
        type: "pipe",
        name: "Polluted Runoff Pipe",
        x: 180,
        y: 242,
        radius: 26,
        points: 100,
        fact: "Water sample confirms toxic dye! Follow the green pollution trail north to the factory."
      },
      {
        id: "t-factory",
        type: "chemical",
        name: "Old Mill Factory (Source)",
        x: 180,
        y: 142,
        radius: 24,
        points: 150,
        fact: "Confirmed! Old Mill Factory is the source polluting Green River."
      }
    ],
    hazards: []
  },

  {
    id: 1,
    title: "Case 1: Green River Valley",
    location: "Green River Valley — Crisis Zone",
    briefing:
      "Chemical foam, factory smog, and illegal dumping have hit Green River Valley. Investigate the marked valley zone, riverbanks, and factory perimeter to tag all 4 pollution sources!",
    timeLimit: 85,
    theme: {
      ground: "#1d3b2a",
      groundDetail: "#244734",
      zoneType: "valley",
      zoneRect: { x: 0, y: 245, w: 960, h: 110 },
      zoneColor: "#0e4d64",
      roadH: { x: 0, y: 155, w: 960, h: 52 },
      roadV: { x: 675, y: 155, w: 60, h: 445 },
      investigationArea: { x: 270, y: 385, w: 350, h: 170, label: "INVESTIGATION AREA" },
      contaminatedWater: [
        { x: 185, y: 292, rx: 115, ry: 34, label: "Toxic Runoff Plume" },
        { x: 520, y: 315, rx: 95, ry: 28, label: "Chemical Foam Zone" }
      ],
      pollutionTrails: [
        {
          sourceClueId: "c1-pipe",
          color: "rgba(163, 230, 53, 0.55)",
          points: [
            [155, 135],
            [155, 242],
            [195, 288],
            [270, 302]
          ]
        },
        {
          sourceClueId: "c1-barrel",
          color: "rgba(234, 179, 8, 0.55)",
          points: [
            [635, 135],
            [635, 185],
            [595, 215],
            [555, 255]
          ]
        },
        {
          sourceClueId: "c1-foam",
          color: "rgba(192, 132, 252, 0.5)",
          points: [
            [560, 125],
            [560, 235],
            [540, 355],
            [540, 425]
          ]
        }
      ],
      ambient: "leaves"
    },
    playerStart: { x: 320, y: 180 },
    obstacles: [
      { x: 40, y: 30, w: 175, h: 105, kind: "factory", label: "Valley Factory" },
      { x: 290, y: 42, w: 125, h: 78, kind: "damagedTrees", label: "Damaged Trees" },
      { x: 495, y: 35, w: 120, h: 90, kind: "factory", label: "Dye Annex" },
      { x: 775, y: 35, w: 140, h: 90, kind: "trees", label: "Pine Ridge" },
      { x: 55, y: 415, w: 120, h: 105, kind: "trees", label: "Riverbank Grove" },
      { x: 785, y: 420, w: 125, h: 105, kind: "trees", label: "Oak Hollow" }
    ],
    clues: [
      {
        id: "c1-pipe",
        type: "pipe",
        name: "Factory Runoff Pipe",
        x: 155,
        y: 242,
        radius: 26,
        points: 150,
        fact: "Untreated industrial dye from Valley Factory is discharging directly into Green River, creating the toxic runoff plume."
      },
      {
        id: "c1-barrel",
        type: "barrel",
        name: "Chemical Barrels",
        x: 635,
        y: 135,
        radius: 24,
        points: 150,
        fact: "Leaking chemical barrels beside Dye Annex seep heavy metals across the road into storm drains."
      },
      {
        id: "c1-plastic",
        type: "trash",
        name: "Dumped Plastic Mound",
        x: 345,
        y: 485,
        radius: 28,
        points: 120,
        fact: "Illegal waste inside the Investigation Area breaks down into microplastics that choke wildlife."
      },
      {
        id: "c1-foam",
        type: "chemical",
        name: "Chemical Foam Slick",
        x: 540,
        y: 425,
        radius: 26,
        points: 180,
        fact: "Phosphate-rich chemical runoff from Dye Annex suffocates fish and turns riverbanks toxic."
      }
    ],
    hazards: [
      { x: 430, y: 300, radius: 30, vx: 60, vy: 0, minX: 280, maxX: 630, damage: 18, kind: "sludge" },
      { x: 445, y: 470, radius: 26, vx: 0, vy: 45, minY: 405, maxY: 530, damage: 15, kind: "fumes" }
    ],
    movingObstacles: [
      { x: 320, y: 168, w: 58, h: 28, vx: 95, minX: 190, maxX: 590, kind: "truck", label: "Waste Van" },
      { x: 350, y: 266, w: 66, h: 24, vx: -75, minX: 300, maxX: 595, kind: "barge", label: "River Barge" }
    ],
    sourceIdentification: {
      prompt: "Compare the collected samples and pollution trails. Which site is the primary source of the chemical foam & heavy metals?",
      options: [
        { id: "valley", label: "Valley Factory", reason: "It emits river dye, but the chemical barrel & foam trails point elsewhere." },
        { id: "dye", label: "Dye Annex", reason: "Correct! Both the leaking chemical barrels and the south foam trail trace directly to Dye Annex." },
        { id: "pine", label: "Pine Ridge Woods", reason: "Healthy forest zone — no industrial discharge detected." }
      ],
      correctId: "dye"
    }
  },

  {
    id: 2,
    title: "Case 2: Smoggy Alley",
    location: "Ironworks Industrial District",
    briefing:
      "Air quality sensors spiked overnight near the old warehouses. Track down all 5 real pollution violations while ignoring misleading decoy signals!",
    timeLimit: 95,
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
      },
      {
        id: "c2-decoy-steam",
        type: "smokestack",
        name: "Clean Steam Vent",
        x: 380,
        y: 120,
        radius: 24,
        points: 0,
        isMisleading: true,
        fact: "False alarm! This vent releases harmless water vapor, not toxic smoke."
      },
      {
        id: "c2-decoy-rain",
        type: "barrel",
        name: "Sealed Rainwater Barrel",
        x: 785,
        y: 485,
        radius: 24,
        points: 0,
        isMisleading: true,
        fact: "False alarm! This barrel safely collects clean rainwater for landscaping."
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
    timeLimit: 100,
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
  },

  {
    id: 4,
    title: "Case 4: Blighted Forest",
    location: "Whispering Woods Reserve",
    briefing:
      "Trees are dying across Whispering Woods. Use your SPACE scanner to reveal hidden chemical evidence buried in contaminated soil, and dodge toxic puddles!",
    timeLimit: 105,
    theme: {
      ground: "#223020",
      groundDetail: "#2a3b26",
      zoneType: "forest",
      zoneRect: { x: 0, y: 0, w: 0, h: 0 },
      zoneColor: "transparent",
      contaminatedSoil: [
        { x: 240, y: 225, rx: 92, ry: 56, label: "Contaminated Soil" },
        { x: 685, y: 365, rx: 105, ry: 62, label: "Chemical Seepage" },
        { x: 470, y: 475, rx: 88, ry: 48, label: "Toxic Soil Patch" }
      ],
      ambient: "leaves"
    },
    playerStart: { x: 95, y: 300 },
    obstacles: [
      { x: 150, y: 65, w: 120, h: 80, kind: "damagedTrees", label: "Dying Pines" },
      { x: 410, y: 60, w: 135, h: 85, kind: "damagedTrees", label: "Withered Grove" },
      { x: 710, y: 70, w: 135, h: 85, kind: "trees", label: "Healthy Canopy" },
      { x: 130, y: 415, w: 125, h: 95, kind: "damagedTrees", label: "Deadwood" },
      { x: 760, y: 445, w: 120, h: 85, kind: "damagedTrees", label: "Blighted Oaks" }
    ],
    clues: [
      {
        id: "c4-barrel-1",
        type: "barrel",
        name: "Rusted Chemical Barrels",
        x: 245,
        y: 220,
        radius: 25,
        points: 180,
        fact: "Corroded chemical barrels leak acidic solvents deep into forest soil and groundwater."
      },
      {
        id: "c4-hidden-1",
        type: "chemical",
        name: "Hidden Buried Canister",
        x: 470,
        y: 270,
        radius: 25,
        points: 220,
        hidden: true,
        fact: "Hidden evidence! Illegal dumping crews buried toxic canisters under forest leaf litter."
      },
      {
        id: "c4-barrel-2",
        type: "barrel",
        name: "Dumped Pesticide Drums",
        x: 690,
        y: 355,
        radius: 25,
        points: 190,
        fact: "Banned pesticides kill soil microbes, leaving surrounding trees unable to absorb nutrients."
      },
      {
        id: "c4-hidden-2",
        type: "trash",
        name: "Hidden Sludge Bags",
        x: 470,
        y: 475,
        radius: 26,
        points: 220,
        hidden: true,
        fact: "Hidden evidence! Discarded industrial sludge bags poison forest roots for years."
      }
    ],
    hazards: [
      { x: 345, y: 315, radius: 32, vx: 0, vy: 0, damage: 16, kind: "sludge" },
      { x: 585, y: 215, radius: 30, vx: 0, vy: 0, damage: 16, kind: "sludge" },
      { x: 615, y: 465, radius: 32, vx: 0, vy: 0, damage: 16, kind: "sludge" }
    ]
  },

  {
    id: 5,
    title: "Case 5: Industrial City",
    location: "Metro Smog District",
    briefing:
      "Heavy smog blankets the city! Watch the changing wind direction, press SPACE for an air-quality scan to trace the plume upwind, and tag all responsible emission sources.",
    timeLimit: 110,
    theme: {
      ground: "#1f2430",
      groundDetail: "#272e3d",
      zoneType: "road",
      zoneRect: { x: 0, y: 255, w: 960, h: 92 },
      zoneColor: "#141821",
      ambient: "smog",
      hasWind: true
    },
    playerStart: { x: 90, y: 300 },
    obstacles: [
      { x: 90, y: 45, w: 165, h: 105, kind: "factory", label: "Steelworks" },
      { x: 400, y: 50, w: 155, h: 100, kind: "factory", label: "Power Plant" },
      { x: 705, y: 48, w: 160, h: 102, kind: "building", label: "City Tower" },
      { x: 160, y: 415, w: 145, h: 95, kind: "building", label: "Transit Hub" },
      { x: 590, y: 415, w: 165, h: 100, kind: "factory", label: "Chemical Refinery" }
    ],
    movingObstacles: [
      { x: 260, y: 266, w: 62, h: 28, vx: 120, minX: 40, maxX: 900, kind: "truck", label: "Cargo Truck" },
      { x: 640, y: 308, w: 62, h: 28, vx: -110, minX: 40, maxX: 900, kind: "truck", label: "Diesel Bus" }
    ],
    clues: [
      {
        id: "c5-steel",
        type: "smokestack",
        name: "Steelworks Furnace Vent",
        x: 175,
        y: 162,
        radius: 26,
        points: 200,
        fact: "Unfiltered furnace stacks release sulfur dioxide and fine soot across the city."
      },
      {
        id: "c5-traffic",
        type: "exhaust",
        name: "Gridlocked Exhaust Plume",
        x: 470,
        y: 300,
        radius: 28,
        points: 180,
        fact: "Stop-and-go heavy traffic traps nitrogen oxides (NOx) at street level."
      },
      {
        id: "c5-power",
        type: "smokestack",
        name: "Coal Boiler Stack",
        x: 475,
        y: 165,
        radius: 26,
        points: 220,
        fact: "High-sulfur coal boilers are a leading contributor to dense urban smog."
      },
      {
        id: "c5-refinery",
        type: "chemical",
        name: "Refinery Flare Leak",
        x: 675,
        y: 402,
        radius: 26,
        points: 220,
        fact: "Leaking refinery valves release volatile hydrocarbons that react with sunlight to form smog."
      },
      {
        id: "c5-decoy",
        type: "smokestack",
        name: "City Tower HVAC Vent",
        x: 785,
        y: 165,
        radius: 24,
        points: 0,
        isMisleading: true,
        fact: "False alarm! This rooftop vent only exhausts filtered indoor air."
      }
    ],
    hazards: [
      { x: 320, y: 195, radius: 34, vx: 65, vy: 0, minX: 160, maxX: 620, damage: 18, kind: "fumes" },
      { x: 520, y: 465, radius: 32, vx: -55, vy: 0, minX: 330, maxX: 560, damage: 18, kind: "fumes" }
    ]
  },

  {
    id: 6,
    title: "Final Case: Green Valley Crisis",
    location: "City, River & Forest Nexus",
    briefing:
      "The final investigation! River, Forest, and City pollution are all connected. Investigate all 3 zones, trace the wind, scan hidden forest waste, and shut down every active source!",
    timeLimit: 135,
    theme: {
      ground: "#1e3226",
      groundDetail: "#253e2f",
      zoneType: "valley",
      zoneRect: { x: 0, y: 245, w: 960, h: 110 },
      zoneColor: "#0e4d64",
      roadH: { x: 0, y: 155, w: 960, h: 52 },
      roadV: { x: 675, y: 155, w: 60, h: 445 },
      investigationArea: { x: 295, y: 390, w: 330, h: 165, label: "FOREST ZONE" },
      contaminatedWater: [
        { x: 190, y: 295, rx: 105, ry: 34, label: "River Plume" },
        { x: 515, y: 305, rx: 95, ry: 30, label: "Chemical Foam" }
      ],
      contaminatedSoil: [
        { x: 460, y: 475, rx: 110, ry: 52, label: "Contaminated Forest Soil" }
      ],
      pollutionTrails: [
        {
          sourceClueId: "c6-pipe",
          color: "rgba(163, 230, 53, 0.6)",
          points: [[155, 135], [155, 242], [190, 295]]
        },
        {
          sourceClueId: "c6-forest-barrel",
          color: "rgba(234, 179, 8, 0.6)",
          points: [[455, 475], [515, 355], [515, 305]]
        }
      ],
      hasWind: true,
      ambient: "smog"
    },
    playerStart: { x: 320, y: 180 },
    obstacles: [
      { x: 40, y: 30, w: 175, h: 105, kind: "factory", label: "City Refinery" },
      { x: 460, y: 35, w: 145, h: 95, kind: "building", label: "Industrial Hub" },
      { x: 775, y: 38, w: 135, h: 85, kind: "factory", label: "Power Annex" },
      { x: 55, y: 415, w: 120, h: 105, kind: "damagedTrees", label: "Dying Pines" },
      { x: 785, y: 420, w: 125, h: 105, kind: "trees", label: "Healthy Woods" }
    ],
    movingObstacles: [
      { x: 310, y: 168, w: 60, h: 28, vx: 110, minX: 190, maxX: 600, kind: "truck", label: "Haul Truck" },
      { x: 350, y: 266, w: 66, h: 24, vx: -80, minX: 300, maxX: 595, kind: "barge", label: "Cargo Barge" }
    ],
    clues: [
      // City Zone
      {
        id: "c6-city-stack",
        type: "smokestack",
        name: "City Refinery Stack",
        x: 155,
        y: 142,
        radius: 25,
        points: 200,
        fact: "City Zone: Unfiltered refinery emissions feed thick smog across the entire valley."
      },
      {
        id: "c6-city-power",
        type: "exhaust",
        name: "Power Annex Exhaust",
        x: 840,
        y: 138,
        radius: 25,
        points: 200,
        fact: "City Zone: Auxiliary generators dump heavy particulate matter into the wind."
      },
      // River Zone
      {
        id: "c6-pipe",
        type: "pipe",
        name: "Main River Runoff Pipe",
        x: 155,
        y: 242,
        radius: 26,
        points: 200,
        fact: "River Zone: Untreated industrial dye flows directly from the city into Green River."
      },
      {
        id: "c6-river-foam",
        type: "chemical",
        name: "River Chemical Foam",
        x: 520,
        y: 360,
        radius: 25,
        points: 200,
        fact: "River Zone: Chemical foam spreads downstream toward the forest wetlands."
      },
      // Forest Zone
      {
        id: "c6-forest-barrel",
        type: "barrel",
        name: "Forest Chemical Barrels",
        x: 360,
        y: 485,
        radius: 25,
        points: 220,
        fact: "Forest Zone: Illegally dumped barrels poison the soil and kill nearby pines."
      },
      {
        id: "c6-forest-hidden",
        type: "chemical",
        name: "Hidden Toxic Vault",
        x: 545,
        y: 495,
        radius: 25,
        points: 250,
        hidden: true,
        fact: "Forest Zone: Secret buried waste vault links all three crisis zones to one syndicate!"
      }
    ],
    hazards: [
      { x: 430, y: 300, radius: 30, vx: 65, vy: 0, minX: 295, maxX: 625, damage: 18, kind: "sludge" },
      { x: 445, y: 465, radius: 28, vx: 0, vy: 45, minY: 405, maxY: 530, damage: 16, kind: "fumes" }
    ],
    sourceIdentification: {
      prompt: "All 3 zones (City, River, and Forest) are documented. What connects the entire Green Valley crisis?",
      options: [
        { id: "weather", label: "Natural Weather Changes", reason: "Weather shifts smog, but it cannot dump barrels or lay runoff pipes." },
        { id: "syndicate", label: "Linked City–River–Forest Dumping", reason: "Case Closed! Refinery smog, river runoff, and hidden forest waste are all tied to the same industrial network." },
        { id: "trees", label: "Healthy Woods Wildlife", reason: "Wildlife is harmed by pollution, never the cause of chemical barrels." }
      ],
      correctId: "syndicate"
    }
  }
];
