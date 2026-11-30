import type { CatalogueItem } from './types'

export const fetchCatalogueItems = async (): Promise<CatalogueItem[]> => {
  const response = await fetch('/api/catalogue-items')
  if (!response.ok) {
    throw new Error(`Failed to load items (${response.status})`)
  }
  return response.json()
}
