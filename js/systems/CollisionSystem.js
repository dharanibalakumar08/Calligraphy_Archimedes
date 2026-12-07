/**
 * CALLIGRAPHY ARCHIMEDES (G1522)
 * Hazard Collision & Obstruction System — Milestone 14
 *
 * Detects collisions between blotting ink hazards and water parcels,
 * water channels, and Archimedes screws, providing obstruction state
 * and fair failure feedback.
 */

export class CollisionSystem {
  /**
   * Circle-vs-circle intersection test.
   * @param {number} ax
   * @param {number} ay
   * @param {number} ar
   * @param {number} bx
   * @param {number} by
   * @param {number} br
   * @returns {boolean}
   */
  circleIntersectsCircle(ax, ay, ar, bx, by, br) {
    const dx = ax - bx;
    const dy = ay - by;
    const sumR = ar + br;
    return dx * dx + dy * dy <= sumR * sumR;
  }

  /**
   * Circle-vs-capsule (line segment with thickness) intersection test.
   * @param {number} cx
   * @param {number} cy
   * @param {number} cr
   * @param {number} x1
   * @param {number} y1
   * @param {number} x2
   * @param {number} y2
   * @param {number} segHalfWidth
   * @returns {boolean}
   */
  circleIntersectsSegment(cx, cy, cr, x1, y1, x2, y2, segHalfWidth = 0) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((cx - x1) * dx + (cy - y1) * dy) / lenSq));
    const px = x1 + dx * t;
    const py = y1 + dy * t;
    const dist = Math.hypot(cx - px, cy - py);
    return dist <= cr + segHalfWidth;
  }

  /**
   * Evaluates all hazard collisions against parcels, channels, and screws.
   * @param {Object} world
   * @param {Array<import('../entities/InkHazard.js').InkHazard>} [world.hazards]
   * @param {Array<import('../entities/WaterParcel.js').WaterParcel>} [world.parcels]
   * @param {Array<Object>} [world.channels]
   * @param {Array<import('../entities/ArchimedesScrew.js').ArchimedesScrew>} [world.screws]
   * @param {(parcel: Object, hazard: Object) => void} [world.onHazardHitParcel]
   * @returns {{ parcelHits: number, obstructedChannels: number, obstructedScrews: number }}
   */
  resolveHazards(world) {
    const hazards = world?.hazards ?? [];
    const parcels = world?.parcels ?? [];
    const channels = world?.channels ?? [];
    const screws = world?.screws ?? [];

    let parcelHits = 0;
    let obstructedChannels = 0;
    let obstructedScrews = 0;

    for (const hazard of hazards) {
      hazard.isObstructing = false;
    }

    // 1. Check channel obstruction
    for (const ch of channels) {
      ch.isObstructed = false;
      const halfW = (ch.width ?? 22) * 0.5;
      for (const hazard of hazards) {
        if (this.circleIntersectsSegment(hazard.x, hazard.y, hazard.radius * 0.85, ch.x1, ch.y1, ch.x2, ch.y2, halfW)) {
          ch.isObstructed = true;
          hazard.isObstructing = true;
        }
      }
      if (ch.isObstructed) obstructedChannels += 1;
    }

    // 2. Check Archimedes screw obstruction (dampens spin if ink fouls the barrel)
    for (const screw of screws) {
      screw.isObstructed = false;
      const p1 = screw.getIntakePoint();
      const p2 = screw.getDischargePoint();
      for (const hazard of hazards) {
        if (this.circleIntersectsSegment(hazard.x, hazard.y, hazard.radius * 0.85, p1.x, p1.y, p2.x, p2.y, screw.radius)) {
          screw.isObstructed = true;
          hazard.isObstructing = true;
          screw.angularVelocity *= 0.88;
        }
      }
      if (screw.isObstructed) obstructedScrews += 1;
    }

    // 3. Check active water parcel vs ink hazard collisions
    for (const parcel of parcels) {
      if (!parcel.isActive) continue;
      for (const hazard of hazards) {
        // Fair collision: slightly forgiving 0.88 factor on hazard radius
        if (this.circleIntersectsCircle(parcel.x, parcel.y, parcel.radius, hazard.x, hazard.y, hazard.radius * 0.88)) {
          parcel.markLost();
          hazard.hitFlash = 1.0;
          hazard.isObstructing = true;
          parcelHits += 1;
          if (typeof world.onHazardHitParcel === 'function') {
            world.onHazardHitParcel(parcel, hazard);
          }
          if (typeof world.onParcelLost === 'function') {
            world.onParcelLost(parcel);
          }
          break;
        }
      }
    }

    return { parcelHits, obstructedChannels, obstructedScrews };
  }
}
