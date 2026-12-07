/**
 * CALLIGRAPHY ARCHIMEDES (G1522)
 * Centralized Game Configuration — Milestone 05
 *
 * Single source of truth for canvas dimensions, colour palette, physics
 * parameters, screw rotation speeds, water parcel behaviour, and temperature cycles.
 */

export const GameConfig = Object.freeze({
  meta: Object.freeze({
    title: 'CALLIGRAPHY ARCHIMEDES',
    gameId: 'G1522',
    subtitle: 'Ink-Stroke Archimedes Physics Puzzle',
    version: '1.0.0',
    totalLevels: 5 // Levels 0 through 4
  }),

  canvas: Object.freeze({
    logicalWidth: 1280,
    logicalHeight: 720,
    maxDeltaSeconds: 0.05,
    maxPixelRatio: 2,
    frameMargin: 28,
    innerMargin: 38
  }),

  palette: Object.freeze({
    parchmentLight: '#f4e8cf',
    parchmentBase: '#ead8b4',
    parchmentEdge: '#d2b786',
    parchmentWarmTint: 'rgba(205, 138, 62, 0.12)',
    parchmentCoolTint: 'rgba(43, 109, 140, 0.12)',
    inkBlack: '#1e1915',
    inkSoft: '#4a3d33',
    inkHazard: '#14110f',
    waterBlue: '#2b6d8c',
    waterHighlight: '#6bb3d1',
    waterFoam: '#d9eff7',
    antiqueBronze: '#9c7438',
    bronzeHighlight: '#c79e59',
    mutedBrown: '#5c4738',
    cisternStone: '#7a634b'
  }),

  physics: Object.freeze({
    gravity: 420,
    channelFriction: 0.94,
    subStepCount: 2,
    alignmentToleranceRad: 0.22,
    idealAlignmentAngleRad: -Math.PI / 4
  }),

  screw: Object.freeze({
    defaultLength: 210,
    defaultRadius: 24,
    defaultPitch: 34,
    defaultAngularSpeed: 2.8, // rad/s
    maxAngularSpeed: 4.5, // rad/s
    angularAcceleration: 14.0, // rad/s^2
    angularDamping: 6.5,
    tiltSpeed: 1.4, // rad/s when adjusting inclination
    minAngle: -Math.PI * 0.44,
    maxAngle: Math.PI * 0.44
  }),

  waterParcel: Object.freeze({
    radius: 11,
    baseFlowSpeed: 88, // px/s along channels
    liftSpeedScale: 42, // px/s per rad/s of aligned screw rotation
    maxSpeed: 260,
    deliveryHoldSeconds: 0.25,
    spillTimeoutSeconds: 4.0
  }),

  temperature: Object.freeze({
    defaultCycleDuration: 18.0, // seconds per full expansion-contraction cycle
    neutralValue: 0, // -1 (full contraction) to +1 (full expansion)
    expansionThreshold: 0.25,
    contractionThreshold: -0.25,
    expansionSpeedMultiplier: 0.78, // thermal expansion tightens bronze clearances
    contractionSpeedMultiplier: 1.18, // contraction loosens clearances
    expansionPitchScale: 1.12,
    contractionPitchScale: 0.9,
    expansionLengthScale: 1.07,
    contractionLengthScale: 0.94,
    defaultThermalAlignmentDrift: 0.14 // rad shift at peak +/-1 temperature
  })
});
