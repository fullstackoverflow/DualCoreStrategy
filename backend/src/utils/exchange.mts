type ResponseData = {
    ResultCode: number;
    Result: {
        cur: {
            price: string;
        }
    }
}

export async function getExchangeRate(code: string): Promise<number> {
    const res = await fetch(`https://finance.pae.baidu.com/vapi/v1/getquotation?group=huilv_minute&code=${code}`);
    const data = await res.json() as ResponseData;
    if (data.ResultCode !== 0) {
        throw new Error("Failed to fetch exchange rate");
    }
    return parseFloat(data.Result.cur.price);
}