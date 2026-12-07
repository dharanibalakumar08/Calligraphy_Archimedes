/**
 * CALLIGRAPHY ARCHIMEDES (G1522)
 * Level 3 — The Blotting Chamber (Milestone 22)
 *
 * Combines two-stage Archimedes screws, cycling thermal expansion/contraction,
 * and moving blotting ink hazards that obstruct channels and contaminate parcels.
 */

import { HAZARD_PATTERNS } from '../entities/InkHazard.js';

export const Level3 = Object.freeze({
  index: 3,
  id: 'level-3',
  name: 'Level 3 — The Blotting Chamber',
  difficulty: 'Artisan',
  isTutorial: false,

  objective: Object.freeze({
    requiredDeliveries: 4,
    description: 'Time your lifts past the oscillating Blotting Ink Spills under thermal drift to deliver 4 parcels.'
  }),

  temperature: Object.freeze({
    enabled: true,
    cycleDuration: 12.0,
    initialPhaseOffset: 0.7
  }),

  spawner: Object.freeze({
    x: 175,
    y: 540,
    interval: 2.4,
    totalSupply: 10,
    initialDelay: 0.6
  }),

  channels: Object.freeze([
    { x1: 170, y1: 540, x2: 335, y2: 540, width: 28 },
    { x1: 472, y1: 400, x2: 695, y2: 400, width: 28 },
    { x1: 832, y1: 260, x2: 1030, y2: 225, width: 28 }
  ]),

  cisterns: Object.freeze([
    {
      type: 'source',
      x: 80,
      y: 500,
      width: 90,
      height: 80,
      capacity: 10,
      label: 'SOURCE BASIN'
    },
    {
      type: 'target',
      x: 1010,
      y: 175,
      width: 130,
      height: 100,
      capacity: 4,
      label: 'UPPER CISTERN'
    }
  ]),

  mounts: Object.freeze([
    { x: 405, y: 470, radius: 18 },
    { x: 765, y: 330, radius: 18 }
  ]),

  screws: Object.freeze([
    {
      id: 'level3-screw-1',
      label: 'Chamber Auger I (CW)',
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
      thermalAlignmentDrift: 0.17
    },
    {
      id: 'level3-screw-2',
      label: 'Chamber Auger II (CCW)',
      x: 765,
      y: 330,
      length: 200,
      radius: 25,
      pitch: 32,
      tiltAngle: -0.95,
      targetAngle: -Math.PI / 4,
      alignmentTolerance: 0.16,
      liftSpinSign: -1,
      thermalSensitivity: 1.0,
      thermalAlignmentDrift: 0.17
    }
  ]),

  hazards: Object.freeze([
    {
      id: 'level3-ink-1',
      x: 585,
      y: 400,
      radius: 22,
      pattern: HAZARD_PATTERNS.OSCILLATE,
      speed: 46,
      amplitude: 68,
      direction: { x: 0, y: 1 },
      phaseOffset: 0
    },
    {
      id: 'level3-ink-2',
      x: 925,
      y: 242,
      radius: 22,
      pattern: HAZARD_PATTERNS.OSCILLATE,
      speed: 52,
      amplitude: 68,
      direction: { x: 0, y: 1 },
      phaseOffset: 1.8
    }
  ])
});
