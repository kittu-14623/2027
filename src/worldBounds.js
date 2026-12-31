export const ROOM_BOUNDS = { minX: -5.2, maxX: 5.2, minZ: -5.2, maxZ: 5.2 }
export const CHAR_RADIUS = 0.45
export const FOLLOW_DISTANCE = 1.25
export const HUG_DISTANCE = 0.65

export const OBSTACLES = [
  { minX: -4.35, maxX: -1.65, minZ: -4.75, maxZ: -3.85 },
  { minX: 0.35, maxX: 3.25, minZ: 0.2, maxZ: 2.25 },
]

export const ZONES = {
  tv: { x: -3, z: -3.1, radius: 1.8 },
  gallery: { x: 3.2, z: -3.8, radius: 2.1 },
  meet: { x: 0, z: 3, radius: 2.3 },
}

export function keepInRoom(position) {
  position.x = Math.max(ROOM_BOUNDS.minX + CHAR_RADIUS, Math.min(ROOM_BOUNDS.maxX - CHAR_RADIUS, position.x))
  position.z = Math.max(ROOM_BOUNDS.minZ + CHAR_RADIUS, Math.min(ROOM_BOUNDS.maxZ - CHAR_RADIUS, position.z))
}

export function slidePastFurniture(position, previous) {
  for (const box of OBSTACLES) {
    const insideX = position.x > box.minX - CHAR_RADIUS && position.x < box.maxX + CHAR_RADIUS
    const insideZ = position.z > box.minZ - CHAR_RADIUS && position.z < box.maxZ + CHAR_RADIUS
    if (!insideX || !insideZ) continue

    const crossedX = previous.x <= box.minX - CHAR_RADIUS || previous.x >= box.maxX + CHAR_RADIUS
    const crossedZ = previous.z <= box.minZ - CHAR_RADIUS || previous.z >= box.maxZ + CHAR_RADIUS
    if (crossedX && !crossedZ) position.x = previous.x
    else if (crossedZ && !crossedX) position.z = previous.z
    else {
      const pushX = Math.min(Math.abs(position.x - box.minX), Math.abs(box.maxX - position.x))
      const pushZ = Math.min(Math.abs(position.z - box.minZ), Math.abs(box.maxZ - position.z))
      if (pushX < pushZ) position.x = position.x < (box.minX + box.maxX) / 2 ? box.minX - CHAR_RADIUS : box.maxX + CHAR_RADIUS
      else position.z = position.z < (box.minZ + box.maxZ) / 2 ? box.minZ - CHAR_RADIUS : box.maxZ + CHAR_RADIUS
    }
  }
  keepInRoom(position)
}
