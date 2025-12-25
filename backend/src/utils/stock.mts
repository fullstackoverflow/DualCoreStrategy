import { Config, QuoteContext } from "longport";
import type { StockQueryOutput } from "../types/stock.mjs";

let config = Config.fromEnv();

console.log(process.env)
console.log(process.env.LONGPORT_ACCESS_TOKEN)

const instance = await QuoteContext.new(config);

export async function GetStock(inputs: { market: string, symbol: string }[]): Promise<StockQueryOutput> {
    const symbols = inputs.map(input => `${input.symbol}.${input.market}`);
    const infos = await instance.staticInfo(symbols);
    const rts = await instance.quote(symbols);

    return inputs.map(input => {
        const fullSymbol = `${input.symbol}.${input.market}`;
        const info = infos.find(i => i.symbol === fullSymbol);
        const rt = rts.find(r => r.symbol === fullSymbol);

        if (!info || !rt) return null;

        return {
            symbol: input.symbol,
            name: info.nameCn,
            currency: info.currency,
            price: Number(rt.lastDone.toString())
        };
    }).filter(item => item !== null) as StockQueryOutput;
}