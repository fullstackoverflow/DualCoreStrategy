export type Currency = 'CNY' | 'USD' | 'HKD';

export type AssetType = 'Dividend' | 'Growth' | 'Bond' | 'Cash' | 'Gold';

export interface Asset {
  id: string;
  name: string;
  symbol: string; // e.g., "510880", "SCHD"
  market?: 'US' | 'HK' | 'SH' | 'SZ';
  currency: Currency;
  type: AssetType;
  currentPrice: number;
  holdingAmount: number; // Number of shares/units
  averageCost: number; // Cost per share/unit
}

export interface Portfolio {
  assets: Asset[];
  totalValueCNY: number;
  totalValueUSD: number;
  totalCostCNY: number; // Total cost converted to CNY
  exchangeRate: number; // USD to CNY
}

export interface MacroIndicators {
  exchangeRate: number; // USD/CNY
}
