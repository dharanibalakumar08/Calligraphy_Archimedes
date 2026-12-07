/**
 * CALLIGRAPHY ARCHIMEDES (G1522)
 * Level 1 — The First Lift (Milestone 16)
 *
 * Controlled parchment studio introducing basic Archimedes screw alignment,
 * clockwise rotation-driven lifting, and upper cistern delivery.
 */

export const Level1 = Object.freeze({
  index: 1,
  id: 'level-1',
  name: 'Level 1 — The First Lift',
  difficulty: 'Apprentice',
  isTutorial: false,

  objective: Object.freeze({
    requiredDeliveries: 3,
    description: 'Align the Archimedes screw (W/S) and rotate clockwise (D/Right) to lift 3 water parcels into the Upper Cistern.'
  }),

  temperature: Object.freeze({
    enabled: false,
    cycleDuration: 18,
    initialPhaseOffset: 0
  }),

  spawner: Object.freeze({
    x: 215,
    y: 514,
    interval: 2.2,
    totalSupply: 5,
    initialDelay: 0.6
  }),

  channels: Object.freeze([
    { x1: 210, y1: 514, x2: 420, y2: 514, width: 26 },
    { x1: 590, y1: 336, x2: 985, y2: 245, width: 28 }
  ]),

  cisterns: Object.freeze([
    {
      type: 'source',
      x: 110,
      y: 472,
      width: 100,
      height: 85,
      capacity: 5,
      label: 'SOURCE BASIN'
    },
    {
      type: 'target',
      x: 960,
      y: 195,
      width: 130,
      height: 100,
      capacity: 3,
      label: 'UPPER CISTERN'
    }
  ]),

  mounts: Object.freeze([
    { x: 505, y: 425, radius: 18 }
  ]),

  screws: Object.freeze([
    {
      id: 'level1-screw-1',
      label: 'Primary Auger',
      x: 505,
      y: 425,
      length: 250,
      radius: 26,
      pitch: 34,
      tiltAngle: -0.45, // Starts slightly shallow; player aligns to -0.785
      targetAngle: -Math.PI / 4,
      alignmentTolerance: 0.16,
      liftSpinSign: 1,
      thermalSensitivity: 0
    }
  ]),

  hazards: Object.freeze([])
});
