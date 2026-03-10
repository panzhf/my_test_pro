import type { DesignSchema } from './types'

export function exportToJson(schema: DesignSchema): string {
  return JSON.stringify(schema, null, 2)
}

export function downloadJson(schema: DesignSchema, filename = 'design.json') {
  const blob = new Blob([exportToJson(schema)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export function loadFromJson(jsonStr: string): DesignSchema {
  return JSON.parse(jsonStr) as DesignSchema
}

export function saveToLocalStorage(schema: DesignSchema, key = 'code-requirement-design') {
  localStorage.setItem(key, exportToJson(schema))
}

export function loadFromLocalStorage(key = 'code-requirement-design'): DesignSchema | null {
  const raw = localStorage.getItem(key)
  if (!raw) return null
  try {
    return loadFromJson(raw)
  } catch {
    return null
  }
}
