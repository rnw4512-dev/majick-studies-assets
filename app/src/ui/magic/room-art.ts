// Compatibility view only; all room-native floater definitions live in room-life.json.
import { roomLife } from './particles'
export const roomSprites = Object.fromEntries(
  Object.entries(roomLife).map(([room, life]) => [
    room,
    life.floaters.filter(f => f.kind === 'sprite').map(f => f.file!),
  ]),
)
