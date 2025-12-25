import { Market } from "./stock.mjs";

export type Target = {
    id: string
    symbol: string
    market?: Market
    type: string,
    currency: string
    holdingAmount: number
    averageCost: number
}