import { tags } from "typia";


export const Market = {
    US: "US",
    HK: "HK",
    SH: "SH",
    SZ: "SZ"
} as const;

export type Market = typeof Market[keyof typeof Market];

export type StockQueryInput =Array<{
    symbol: string & tags.MinLength<1>;
    market: Market;
}>;

export type StockQueryOutput = Array<{
    symbol: string
    name: string
    currency: string
    price: number
}>;