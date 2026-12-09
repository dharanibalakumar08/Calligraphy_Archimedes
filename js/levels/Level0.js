/**
 * CALLIGRAPHY ARCHIMEDES (G1522)
 * Level 0 — Interactive Training Studio (Milestone 21)
 *
 * Interactive onboarding studio teaching screw selection, clockwise and
 * anticlockwise rotation, mechanical alignment, water parcel lifting,
 * upper cistern delivery, temperature indicators, ink hazards, and restart.
 */

import { HAZARD_PATTERNS } from '../entities/InkHazard.js';
import { PARCEL_STATES } from '../entities/WaterParcel.js';

export const TRAINING_STEPS = Object.freeze([
  {
    id: 'welcome-select',
    title: '1. The Parchment Studio & Screw',
    keyHint: 'CLICK SCREW',
    instruction: 'Click the Archimedes Screw to select the bronze rig and inspect its pivot.',
    highlight: { x: 505, y: 425, radius: 75 },
    check: (ctx) => ctx.selectedScrew && (ctx.pointerClicked || ctx.elapsed > 2.2)
  },
  {
    id: 'rotate-cw',
    title: '2. Clockwise Rotation',
    keyHint: 'HOLD D / →',
    instruction: 'Hold D or Right Arrow to spin the Archimedes screw clockwise.',
    highlight: { x: 505, y: 425, radius: 60 },
    check: (ctx) => ctx.selectedScrew && ctx.selectedScrew.angularVelocity > 1.2
  },
  {
    id: 'rotate-ccw',
    title: '3. Anticlockwise Rotation',
    keyHint: 'HOLD A / ←',
    instruction: 'Hold A or Left Arrow to reverse spin anticlockwise. Direction controls lift vs. drain!',
    highlight: { x: 505, y: 425, radius: 60 },
    check: (ctx) => ctx.selectedScrew && ctx.selectedScrew.angularVelocity < -1.0
  },
  {
    id: 'align-screw',
    title: '4. Mechanical Alignment',
    keyHint: 'HOLD W / S',
    instruction: 'Use W / S (or Up / Down) to align the screw with the dashed target guide.',
    highlight: { x: 595, y: 335, radius: 44 },
    check: (ctx) => ctx.selectedScrew && ctx.selectedScrew.isAligned
  },
  {
    id: 'lift-parcel',
    title: '5. Lifting Water Parcels',
    keyHint: 'D + ALIGNED',
    instruction: 'Keep the screw aligned and spin clockwise (D / Right) to lift a water parcel up the barrel.',
    highlight: { x: 420, y: 514, radius: 48 },
    check: (ctx) => ctx.parcels.some((p) => p.state === PARCEL_STATES.IN_SCREW) || ctx.delivered > 0
  },
  {
    id: 'deliver-cistern',
    title: '6. Cistern, Thermal, Ink & Restart',
    keyHint: 'DELIVER 2 • R=RESTART',
    instruction: 'Deliver 2 parcels to the Upper Cistern! Watch TEMP (top-right) & Ink Blots. Press R anytime to restart.',
    highlight: { x: 1025, y: 245, radius: 78 },
    check: (ctx) => ctx.delivered >= 2
  }
]);

export const Level0 = Object.freeze({
  index: 0,
  id: 'level-0',
  name: 'Level 0 — Training Studio',
  difficulty: 'Onboarding',
  isTutorial: true,

  objective: Object.freeze({
    requiredDeliveries: 2,
    description: 'Complete all interactive training steps and deliver 2 water parcels to the Upper Cistern.'
  }),

  temperature: Object.freeze({
    enabled: true,
    cycleDuration: 24.0,
    initialPhaseOffset: 0
  }),

  spawner: Object.freeze({
    x: 215,
    y: 514,
    interval: 2.8,
    totalSupply: 6,
    initialDelay: 1.0
  }),

  channels: Object.freeze([
    { x1: 210, y1: 514, x2: 420, y2: 514, width: 28 },
    { x1: 590, y1: 336, x2: 985, y2: 245, width: 30 }
  ]),

  cisterns: Object.freeze([
    {
      type: 'source',
      x: 110,
      y: 472,
      width: 100,
      height: 85,
      capacity: 6,
      label: 'SOURCE BASIN'
    },
    {
      type: 'target',
      x: 960,
      y: 195,
      width: 130,
      height: 100,
      capacity: 2,
      label: 'UPPER CISTERN'
    }
  ]),

  mounts: Object.freeze([
    { x: 505, y: 425, radius: 18 }
  ]),

  screws: Object.freeze([
    {
      id: 'level0-screw-1',
      label: 'Training Auger',
      x: 505,
      y: 425,
      length: 250,
      radius: 26,
      pitch: 34,
      tiltAngle: -0.48,
      targetAngle: -Math.PI / 4,
      alignmentTolerance: 0.18,
      liftSpinSign: 1,
      thermalSensitivity: 0.25,
      thermalAlignmentDrift: 0.06
    }
  ]),

  // Safe decorative/demonstration ink blot positioned below the channel so learners see it without unfair loss
  hazards: Object.freeze([
    {
      id: 'level0-demo-ink',
      x: 780,
      y: 470,
      radius: 20,
      pattern: HAZARD_PATTERNS.OSCILLATE,
      speed: 35,
      amplitude: 36,
      direction: { x: 1, y: 0 }
    }
  ])
});
