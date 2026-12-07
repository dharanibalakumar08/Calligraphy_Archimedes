/**
 * CALLIGRAPHY ARCHIMEDES (G1522)
 * Level 2 — Thermal Expansion (Milestone 17)
 *
 * Two-stage Archimedes relay under cycling ambient temperature.
 * Expansion and contraction shift screw length, clearance speed, and
 * target alignment, requiring active re-alignment across both rigs.
 */

export const Level2 = Object.freeze({
  index: 2,
  id: 'level-2',
  name: 'Level 2 — Thermal Expansion',
  difficulty: 'Journeyman',
  isTutorial: false,

  objective: Object.freeze({
    requiredDeliveries: 4,
    description: 'Compensate for thermal drift on both screws (click/Tab to switch, D clockwise / A anticlockwise) and deliver 4 parcels.'
  }),

  temperature: Object.freeze({
    enabled: true,
    cycleDuration: 14.0,
    initialPhaseOffset: 0.4
  }),

  spawner: Object.freeze({
    x: 185,
    y: 540,
    interval: 2.3,
    totalSupply: 7,
    initialDelay: 0.6
  }),

  channels: Object.freeze([
    { x1: 180, y1: 540, x2: 335, y2: 540, width: 28 },
    { x1: 472, y1: 400, x2: 685, y2: 400, width: 28 },
    { x1: 822, y1: 260, x2: 1020, y2: 225, width: 28 }
  ]),

  cisterns: Object.freeze([
    {
      type: 'source',
      x: 90,
      y: 500,
      width: 90,
      height: 80,
      capacity: 7,
      label: 'SOURCE BASIN'
    },
    {
      type: 'target',
      x: 1000,
      y: 175,
      width: 130,
      height: 100,
      capacity: 4,
      label: 'UPPER CISTERN'
    }
  ]),

  mounts: Object.freeze([
    { x: 405, y: 470, radius: 18 },
    { x: 755, y: 330, radius: 18 }
  ]),

  screws: Object.freeze([
    {
      id: 'level2-screw-1',
      label: 'Lower Auger (CW)',
      x: 405,
      y: 470,
      length: 200,
      radius: 25,
      pitch: 32,
      tiltAngle: -0.58,
      targetAngle: -Math.PI / 4,
      alignmentTolerance: 0.16,
      liftSpinSign: 1,
      thermalSensitivity: 1.0,
      thermalAlignmentDrift: 0.18
    },
    {
      id: 'level2-screw-2',
      label: 'Upper Auger (CCW)',
      x: 755,
      y: 330,
      length: 200,
      radius: 25,
      pitch: 32,
      tiltAngle: -0.95,
      targetAngle: -Math.PI / 4,
      alignmentTolerance: 0.16,
      liftSpinSign: -1,
      thermalSensitivity: 1.0,
      thermalAlignmentDrift: 0.18
    }
  ]),

  hazards: Object.freeze([])
});
