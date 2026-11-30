import type { CatalogueItem } from "./types"

export const formatMoney = (money: CatalogueItem['cost']) => {
  if (!money) {
    return '-'
  }
  return `${money.currencyCode} ${money.amount.toFixed(2)}`
}
