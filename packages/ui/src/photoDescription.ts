import type { Message } from "./types"

export function photoDescription(name: string, index: number, readings: Message["photo_readings"]) {
  const side = readings?.find((reading) => reading.index === index)?.opening
  if (!side) return name
  return side === "unclear"
    ? `${name}. The opening is hard to see in this photo.`
    : `${name}. The opening appears to face ${side} in this photo.`
}
