let idCounter = 0
export function genId(): string {
  return `node_${Date.now()}_${++idCounter}`
}
