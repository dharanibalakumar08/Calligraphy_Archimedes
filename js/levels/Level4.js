/**
 * CALLIGRAPHY ARCHIMEDES (G1522)
 * Level 4 — The Grand Cistern (Milestone 23)
 *
 * High-pressure 3-stage finale combining alternating CW/CCW Archimedes screws,
 * rapid thermal expansion/contraction cycles, and three moving ink hazards
 * across oscillating, orbiting, and patrolling patterns.
 */

import { HAZARD_PATTERNS } from '../entities/InkHazard.js';

export const Level4 = Object.freeze({
  index: 4,
  id: 'level-4',
  name: 'Level 4 — The Grand Cistern',
  difficulty: 'Master',
  isTutorial: false,

  objective: Object.freeze({
    requiredDeliveries: 5,
    description: 'Master all 3 Archimedes rigs, thermal drift, and moving ink spills to fill the Grand Cistern (5 parcels).'
  }),

  temperature: Object.freeze({
    enabled: true,
    cycleDuration: 10.5,
    initialPhaseOffset: 1.1
  }),

  spawner: Object.freeze({
    x: 155,
    y: 570,
    interval: 2.3,
    totalSupply: 14,
    initialDelay: 0.6
  }),

  channels: Object.freeze([
    { x1: 150, y1: 570, x2: 280, y2: 570, width: 28 },
    { x1: 406, y1: 440, x2: 575, y2: 440, width: 28 },
    { x1: 700, y1: 310, x2: 865, y2: 310, width: 28 },
    { x1: 990, y1: 180, x2: 1105, y2: 180, width: 28 }
  ]),

  cisterns: Object.freeze([
    {
      type: 'source',
      x: 65,
      y: 530,
      width: 85,
      height: 80,
      capacity: 14,
      label: 'SOURCE BASIN'
    },
    {
      type: 'target',
      x: 1085,
      y: 135,
      width: 125,
      height: 105,
      capacity: 5,
      label: 'GRAND CISTERN'
    }
  ]),

  mounts: Object.freeze([
    { x: 345, y: 505, radius: 17 },
    { x: 640, y: 375, radius: 17 },
    { x: 930, y: 245, radius: 17 }
  ]),

  screws: Object.freeze([
    {
      id: 'level4-screw-1',
      label: 'Grand Auger I (CW)',
      x: 345,
      y: 505,
      length: 185,
      radius: 24,
      pitch: 30,
      tiltAngle: -0.6,
      targetAngle: -Math.PI / 4,
      alignmentTolerance: 0.16,
      liftSpinSign: 1,
      thermalSensitivity: 1.0,
      thermalAlignmentDrift: 0.18
    },
    {
      id: 'level4-screw-2',
      label: 'Grand Auger II (CCW)',
      x: 640,
      y: 375,
      length: 185,
      radius: 24,
      pitch: 30,
      tiltAngle: -0.95,
      targetAngle: -Math.PI / 4,
      alignmentTolerance: 0.16,
      liftSpinSign: -1,
      thermalSensitivity: 1.0,
      thermalAlignmentDrift: 0.18
    },
    {
      id: 'level4-screw-3',
      label: 'Grand Auger III (CW)',
      x: 930,
      y: 245,
      length: 185,
      radius: 24,
      pitch: 30,
      tiltAngle: -0.62,
      targetAngle: -Math.PI / 4,
      alignmentTolerance: 0.16,
      liftSpinSign: 1,
      thermalSensitivity: 1.0,
      thermalAlignmentDrift: 0.18
    }
  ]),

  hazards: Object.freeze([
    {
      id: 'level4-ink-1',
      x: 490,
      y: 440,
      radius: 20,
      pattern: HAZARD_PATTERNS.OSCILLATE,
      speed: 44,
      amplitude: 66,
      direction: { x: 0, y: 1 },
      phaseOffset: 0
    },
    {
      id: 'level4-ink-2',
      x: 785,
      y: 310,
      radius: 20,
      pattern: HAZARD_PATTERNS.ORBIT,
      speed: 46,
      orbitRadius: 56,
      phaseOffset: 1.5
    },
    {
      id: 'level4-ink-3',
      x: 1042,
      y: 130,
      radius: 19,
      pattern: HAZARD_PATTERNS.PATROL,
      speed: 42,
      direction: { x: 0, y: 1 },
      bounds: { minX: 1042, maxX: 1042, minY: 115, maxY: 245 }
    }
  ])
});
