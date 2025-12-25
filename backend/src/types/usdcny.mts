import { tags } from "typia";

export type ExchangeInput = {
    code: string & tags.MinLength<1>;
}

export type ExchangeResponse = {
    rate: number & tags.Type<"float">;
}